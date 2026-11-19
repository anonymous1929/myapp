// Stage 2: Bookings API
//
// Endpoints to implement in this file:
//   GET    /api/bookings       -> return the full list of bookings
//   POST   /api/bookings       -> create a new booking, save it to bookings.json
//   DELETE /api/bookings/:id   -> remove a booking by id
//
// A booking object looks like this:
// {
//   "id": "b1",              // generate with Date.now().toString()
//   "roomId": "r1",
//   "clubName": "Chess Club",
//   "date": "2026-10-01",
//   "startTime": "14:00",
//   "endTime": "15:00",
//   "purpose": "Weekly meeting"
// }

const express = require("express");
const router = express.Router();
const { readData, writeData } = require("../utils/jsonStore");

// GET /api/bookings
router.get("/", (req, res) => {
  // TODO (Stage 2):
  // 1. Read bookings.json using readData()
  // 2. Send it back with res.json(...)

  const bookings = readData("bookings.json");
  return res.json(bookings);

  // res.status(501).json({ error: "Not implemented yet" });
});

// POST /api/bookings
router.post("/", (req, res) => {
  // TODO (Stage 2):
  // 1. Read the new booking fields from req.body
  //    (roomId, clubName, date, startTime, endTime, purpose)
  // 2. Validate that required fields are present
  //    (res.status(400).json({ error: "..." }) if something is missing)
  // 3. Read the current bookings from bookings.json
  // 4. Create a new booking object with a unique id
  // 5. Add it to the array and writeData("bookings.json", updatedArray)
  // 6. res.status(201).json(newBooking)

  const { roomId, clubName, date, startTime, endTime, purpose = "" } = req.body || {};
  /* Stage 2 checked these fields here. validateBookingDetails now checks them for both POST and PUT.
  const requiredFields = [roomId, clubName, date, startTime, endTime];

  if (requiredFields.some((value) => typeof value !== "string" || !value.trim())) {
    return res.status(400).json({
      error: "roomId, clubName, date, startTime, and endTime are required.",
    });
  }

  if (typeof purpose !== "string") {
    return res.status(400).json({ error: "purpose must be a string." });
  }
  */

  const validationError = validateBookingDetails(req.body);
  if (validationError) {
    return res.status(validationError.status).json({ error: validationError.error });
  }

  const bookings = readData("bookings.json");
  let id = Date.now().toString();

  while (bookings.some((booking) => booking.id === id)) {
    id = (Number(id) + 1).toString();
  }

  const newBooking = { id, roomId, clubName, date, startTime, endTime, purpose };
  newBooking.bookedBy = req.body.bookedBy === undefined ? "" : req.body.bookedBy.trim();
  bookings.push(newBooking);
  writeData("bookings.json", bookings);
  return res.status(201).json(newBooking);

  // res.status(501).json({ error: "Not implemented yet" });
});

// DELETE /api/bookings/:id
router.delete("/:id", (req, res) => {
  // TODO (Stage 2):
  // 1. Read the current bookings from bookings.json
  // 2. Filter out the booking whose id matches req.params.id
  // 3. If nothing was removed, res.status(404).json({ error: "Booking not found" })
  // 4. Otherwise writeData("bookings.json", filteredArray)
  // 5. res.status(200).json({ message: "Booking canceled" })

  const bookings = readData("bookings.json");
  const filteredBookings = bookings.filter((booking) => booking.id !== req.params.id);

  if (filteredBookings.length === bookings.length) {
    return res.status(404).json({ error: "Booking not found" });
  }

  writeData("bookings.json", filteredBookings);
  return res.status(200).json({ message: "Booking canceled" });

  // res.status(501).json({ error: "Not implemented yet" });
});

router.put("/:id", (req, res) => {
  const bookings = readData("bookings.json");
  const index = bookings.findIndex((booking) => booking.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Booking not found" });
  }

  const validationError = validateBookingDetails(req.body, req.params.id);
  if (validationError) {
    return res.status(validationError.status).json({ error: validationError.error });
  }

  const { roomId, clubName, date, startTime, endTime, purpose = "", bookedBy } = req.body;
  const updatedBooking = {
    ...bookings[index],
    roomId,
    clubName: clubName.trim(),
    date,
    startTime,
    endTime,
    purpose,
    bookedBy: bookedBy === undefined ? bookings[index].bookedBy || "" : bookedBy.trim(),
  };

  bookings[index] = updatedBooking;
  writeData("bookings.json", bookings);
  return res.json(updatedBooking);
});

function validateBookingDetails(data, bookingId) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { status: 400, error: "A booking object is required." };
  }

  const { roomId, clubName, date, startTime, endTime, purpose, bookedBy } = data;
  if ([roomId, clubName, date, startTime, endTime].some((value) => typeof value !== "string" || !value.trim())) {
    return { status: 400, error: "roomId, clubName, date, startTime, and endTime are required." };
  }

  if (purpose !== undefined && typeof purpose !== "string") {
    return { status: 400, error: "purpose must be a string." };
  }

  if (bookedBy !== undefined && (typeof bookedBy !== "string" || !bookedBy.trim())) {
    return { status: 400, error: "Please enter the name of the person making the booking." };
  }

  if (!readData("rooms.json").some((room) => room.id === roomId)) {
    return { status: 400, error: "Please select an existing room." };
  }

  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    return { status: 400, error: "Please enter a valid date." };
  }

  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!timePattern.test(startTime) || !timePattern.test(endTime) || endTime <= startTime) {
    return { status: 400, error: "Enter valid times with the end time after the start time." };
  }

  const conflict = readData("bookings.json").some((booking) =>
    booking.id !== bookingId && booking.roomId === roomId && booking.date === date &&
    startTime < booking.endTime && endTime > booking.startTime
  );

  if (conflict) {
    return { status: 409, error: "This room is already booked during the selected time." };
  }

  return null;
}

module.exports = router;
