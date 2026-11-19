// api.js
//
// This file is the ONLY place that talks to the backend.
// rooms.js / booking.js / my-bookings.js all call the functions below -
// they never use fetch() directly. This keeps things organized and
// makes Stage 3 (integration) simple: you only edit this one file.
//
// STAGE 1 (Frontend only, no backend yet):
//   Leave this file as-is. The functions below return hardcoded
//   "mock" data so you can build and style your pages first.
//
// STAGE 3 (Integration):
//   Replace the body of each function with a real fetch() call to
//   your Express server, started with "npm start" at http://localhost:3000.
//   Examples are shown in the comments below each function.

// ---------- Mock data used only in Stage 1 ----------
/* Stage 1 used these examples before room and booking data came from Express.
const MOCK_ROOMS = [
  {
    id: "r1",
    name: "Bayou City Room",
    capacity: 12,
    equipment: ["Projector", "Whiteboard", "Conference Phone"],
    foodAllowed: true,
  },
  {
    id: "r2",
    name: "Cullen Room",
    capacity: 8,
    equipment: ["TV Screen", "Whiteboard"],
    foodAllowed: false,
  },
];

let MOCK_BOOKINGS = [];
*/

// ---------- Rooms ----------

async function getRooms() {
  return requestApi("/api/rooms");

  // STAGE 1 (current):
  // return MOCK_ROOMS;

  // STAGE 3: replace the line above with:
  // const response = await fetch("/api/rooms");
  // return await response.json();
}

async function getRoomById(id) {
  return requestApi(`/api/rooms/${encodeURIComponent(id)}`);

  // STAGE 1 (current):
  // return MOCK_ROOMS.find((room) => room.id === id);

  // STAGE 3: replace the two lines above with:
  // const response = await fetch(`/api/rooms/${id}`);
  // return await response.json();
}

// ---------- Bookings ----------

async function getBookings() {
  // TODO (Stage 1): return MOCK_BOOKINGS
  // TODO (Stage 3): fetch("/api/bookings") and return the parsed JSON
  return requestApi("/api/bookings");

  /* Stage 1 loaded demo bookings from browser storage.
  const savedBookings = localStorage.getItem("uh-room-bookings-demo");
  if (savedBookings !== null) {
    const bookings = JSON.parse(savedBookings);
    if (!Array.isArray(bookings)) {
      throw new Error("Saved demo bookings could not be read.");
    }
    MOCK_BOOKINGS = bookings;
  }
  return MOCK_BOOKINGS;
  */
}

async function createBooking(bookingData) {
  // bookingData looks like:
  // { roomId, clubName, date, startTime, endTime, purpose }

  // TODO (Stage 1): push a new object (with a generated id) into
  //   MOCK_BOOKINGS and return it.
  // TODO (Stage 3): fetch("/api/bookings", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(bookingData),
  // }) and return the parsed JSON.
  return requestApi("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookingData),
  });

  /* Stage 1 saved new bookings in this browser.
  await getBookings();
  const booking = {
    ...bookingData,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  };
  const bookings = [...MOCK_BOOKINGS, booking];
  localStorage.setItem("uh-room-bookings-demo", JSON.stringify(bookings));
  MOCK_BOOKINGS = bookings;
  return booking;
  */
}

async function deleteBooking(id) {
  // TODO (Stage 1): remove the matching booking from MOCK_BOOKINGS.
  // TODO (Stage 3): fetch(`/api/bookings/${id}`, { method: "DELETE" }).
  return requestApi(`/api/bookings/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  /* Stage 1 canceled bookings in this browser.
  await getBookings();
  const bookings = MOCK_BOOKINGS.filter((booking) => booking.id !== id);
  localStorage.setItem("uh-room-bookings-demo", JSON.stringify(bookings));
  MOCK_BOOKINGS = bookings;
  */
}

async function requestApi(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "The request could not be completed.");
  }

  return data;
}

async function updateBooking(id, bookingData) {
  return requestApi(`/api/bookings/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookingData),
  });
}
