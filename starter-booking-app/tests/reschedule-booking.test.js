import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

async function createBooking(overrides = {}) {
  const title = overrides.title || `Booking ${Date.now()}-${Math.random()}`;
  const response = await app.book({...overrides, title});
  assert.equal(response.status, 201);
  const bookings = await app.listBookings();
  const created = bookings.find((item) => item.title === title);
  assert.ok(created, 'Expected created booking to be listed');
  return created;
}

test('reschedules a valid booking in place and updates room slots', async () => {
  const target = await createBooking({
    roomId: 1,
    title: 'Design sync',
    date: '2099-07-01',
    startTime: '09:00',
    endTime: '10:00',
  });

  const beforeCount = (await app.listBookings()).length;
  const response = await app.api(`/api/bookings/${target.id}`, 'PATCH', {
    date: '2099-07-02',
    startTime: '14:00',
    endTime: '15:30',
  });

  assert.equal(response.status, 200);
  const afterBookings = await app.listBookings();
  assert.equal(afterBookings.length, beforeCount);

  const updated = afterBookings.find((item) => item.id === target.id);
  assert.equal(updated.title, 'Design sync');
  assert.equal(updated.roomId, 1);
  assert.equal(updated.status, 'booked');
  assert.equal(updated.date, '2099-07-02');
  assert.equal(updated.startTime, '14:00');
  assert.equal(updated.endTime, '15:30');

  const oldDayRooms = (await app.api('/api/rooms?date=2099-07-01')).body;
  const oldRoom = oldDayRooms.find((room) => room.id === 1);
  assert.equal(oldRoom.bookedSlots.length, 0);

  const newDayRooms = (await app.api('/api/rooms?date=2099-07-02')).body;
  const newRoom = newDayRooms.find((room) => room.id === 1);
  assert.deepEqual(newRoom.bookedSlots, [{startTime: '14:00', endTime: '15:30'}]);
});

test('rejects reschedule when endTime is not after startTime', async () => {
  const target = await createBooking({
    title: 'Invalid time test',
    date: '2099-07-03',
    startTime: '09:00',
    endTime: '10:00',
  });

  const equalTime = await app.api(`/api/bookings/${target.id}`, 'PATCH', {
    date: '2099-07-03',
    startTime: '15:00',
    endTime: '15:00',
  });
  assert.equal(equalTime.status, 400);

  const reversedTime = await app.api(`/api/bookings/${target.id}`, 'PATCH', {
    date: '2099-07-03',
    startTime: '16:00',
    endTime: '15:00',
  });
  assert.equal(reversedTime.status, 400);

  const unchanged = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(unchanged.startTime, '09:00');
  assert.equal(unchanged.endTime, '10:00');
});

test('rejects reschedule when date or time format is invalid or missing', async () => {
  const target = await createBooking({
    title: 'Invalid format test',
    date: '2099-07-04',
    startTime: '09:00',
    endTime: '10:00',
  });

  const invalidCases = [
    {date: '2099-02-31', startTime: '11:00', endTime: '12:00'},
    {date: '04-07-2099', startTime: '11:00', endTime: '12:00'},
    {date: '2099-07-04', startTime: '11-00', endTime: '12:00'},
    {date: '', startTime: '11:00', endTime: '12:00'},
  ];

  for (const payload of invalidCases) {
    const response = await app.api(`/api/bookings/${target.id}`, 'PATCH', payload);
    assert.equal(response.status, 400, `Expected 400 for payload ${JSON.stringify(payload)}`);
  }

  const unchanged = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(unchanged.date, '2099-07-04');
  assert.equal(unchanged.startTime, '09:00');
  assert.equal(unchanged.endTime, '10:00');
});

test('returns 404 when rescheduling a non-existent booking', async () => {
  const response = await app.api('/api/bookings/999999', 'PATCH', {
    date: '2099-07-05',
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 404);
  assert.equal(response.body.error, 'Không tìm thấy lịch đặt');
});

test('rejects rescheduling a cancelled booking', async () => {
  const target = await createBooking({
    title: 'Already cancelled',
    date: '2099-07-10',
    startTime: '09:00',
    endTime: '10:00',
  });
  const cancelRes = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 200);

  const response = await app.api(`/api/bookings/${target.id}`, 'PATCH', {
    date: '2099-07-11',
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 409);
  assert.equal(response.body.error, 'Không thể đổi giờ lịch đã hủy');

  const unchanged = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(unchanged.status, 'cancelled');
  assert.equal(unchanged.date, '2099-07-10');
  assert.equal(unchanged.startTime, '09:00');
});

test('rejects rescheduling a booking that has already started', async () => {
  const target = await createBooking({
    title: 'Past meeting',
    date: '2020-01-01',
    startTime: '09:00',
    endTime: '10:00',
  });

  const response = await app.api(`/api/bookings/${target.id}`, 'PATCH', {
    date: '2099-07-12',
    startTime: '14:00',
    endTime: '15:00',
  });
  assert.equal(response.status, 409);
  assert.equal(response.body.error, 'Không thể đổi giờ lịch đã bắt đầu');

  const unchanged = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(unchanged.date, '2020-01-01');
  assert.equal(unchanged.startTime, '09:00');
});

test('rejects rescheduling a future booking to a past date or time', async () => {
  const target = await createBooking({
    title: 'Future to past',
    date: '2099-07-13',
    startTime: '09:00',
    endTime: '10:00',
  });

  const response = await app.api(`/api/bookings/${target.id}`, 'PATCH', {
    date: '2020-01-02',
    startTime: '09:00',
    endTime: '10:00',
  });
  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'Không thể đổi lịch sang thời điểm đã qua');

  const unchanged = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(unchanged.date, '2099-07-13');
  assert.equal(unchanged.startTime, '09:00');
});

test('rejects rescheduling into a slot overlapping another active booking in the same room', async () => {
  const bookingA = await createBooking({
    roomId: 1,
    title: 'Booking A',
    date: '2099-07-14',
    startTime: '09:00',
    endTime: '10:00',
  });
  await createBooking({
    roomId: 1,
    title: 'Booking B',
    date: '2099-07-14',
    startTime: '11:00',
    endTime: '12:00',
  });

  const response = await app.api(`/api/bookings/${bookingA.id}`, 'PATCH', {
    date: '2099-07-14',
    startTime: '11:30',
    endTime: '12:30',
  });
  assert.equal(response.status, 409);
  assert.equal(response.body.error, 'Phòng đã có người đặt trong giờ này');

  const unchanged = (await app.listBookings()).find((item) => item.id === bookingA.id);
  assert.equal(unchanged.startTime, '09:00');
  assert.equal(unchanged.endTime, '10:00');
});

test('allows rescheduling overlapping with the booking own previous slot', async () => {
  const target = await createBooking({
    roomId: 2,
    title: 'Shift slightly',
    date: '2099-07-15',
    startTime: '09:00',
    endTime: '10:00',
  });

  const response = await app.api(`/api/bookings/${target.id}`, 'PATCH', {
    date: '2099-07-15',
    startTime: '09:30',
    endTime: '10:30',
  });
  assert.equal(response.status, 200);

  const updated = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(updated.startTime, '09:30');
  assert.equal(updated.endTime, '10:30');
});

test('allows rescheduling into a slot freed by a cancelled booking', async () => {
  const cancelled = await createBooking({
    roomId: 2,
    title: 'Freed slot',
    date: '2099-07-16',
    startTime: '14:00',
    endTime: '15:00',
  });
  assert.equal((await app.api(`/api/bookings/${cancelled.id}/cancel`, 'PATCH', {scope: 'single'})).status, 200);

  const target = await createBooking({
    roomId: 2,
    title: 'Move to freed slot',
    date: '2099-07-16',
    startTime: '09:00',
    endTime: '10:00',
  });
  const response = await app.api(`/api/bookings/${target.id}`, 'PATCH', {
    date: '2099-07-16',
    startTime: '14:00',
    endTime: '15:00',
  });
  assert.equal(response.status, 200);
});

test('rescheduling one occurrence in a weekly series does not change siblings', async () => {
  const seriesRes = await app.book({
    roomId: 3,
    title: 'Weekly standup',
    date: '2099-08-03',
    startTime: '09:00',
    endTime: '10:00',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(seriesRes.status, 201);

  const items = (await app.listBookings()).filter((item) => item.seriesId === seriesRes.body.seriesId);
  assert.equal(items.length, 3);
  const second = items[1];

  const response = await app.api(`/api/bookings/${second.id}`, 'PATCH', {
    date: '2099-08-11',
    startTime: '15:00',
    endTime: '16:00',
  });
  assert.equal(response.status, 200);

  const afterItems = (await app.listBookings()).filter((item) => item.seriesId === seriesRes.body.seriesId);
  assert.equal(afterItems.find((item) => item.id === items[0].id).date, '2099-08-03');
  assert.equal(afterItems.find((item) => item.id === second.id).date, '2099-08-11');
  assert.equal(afterItems.find((item) => item.id === second.id).startTime, '15:00');
  assert.equal(afterItems.find((item) => item.id === items[2].id).date, '2099-08-17');
});
