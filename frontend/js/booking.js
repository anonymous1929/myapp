// booking.js
//
// Handles the "Book a Room" form on booking.html.
// Use rooms.js as your reference for how to fetch data and build
// HTML with template strings.

const editingBookingId = new URLSearchParams(window.location.search).get("bookingId");

async function populateRoomSelect() {
  const select = document.getElementById("room-select");

  // TODO:
  // 1. Call getRooms() from api.js
  // 2. For each room, create an <option value="ROOM_ID">ROOM_NAME</option>
  // 3. Append the options to `select`
  const statusEl = document.getElementById("form-status");
  const submitButton = document.querySelector("button[type='submit']");
  select.disabled = true;
  submitButton.disabled = true;

  try {
    const rooms = await getRooms();
    for (const room of rooms) {
      const option = document.createElement("option");
      option.value = room.id;
      option.textContent = room.name;
      select.appendChild(option);
    }
    if (rooms.length === 0) {
      throw new Error("No rooms are available to book right now.");
    }
    await loadBookingForEdit();
    select.disabled = false;
    submitButton.disabled = false;
  } catch (error) {
    statusEl.textContent = error.message || "Rooms could not be loaded. Please reload the page.";
    statusEl.className = "status-message error";
  }
}

function handleBookingSubmit(event) {
  event.preventDefault();

  const statusEl = document.getElementById("form-status");

  // TODO:
  // 1. Read the form values (roomId, clubName, date, startTime, endTime, purpose)
  //    Hint: use document.getElementById(...).value for each field
  // 2. Build a bookingData object matching the shape described in api.js
  // 3. Call createBooking(bookingData) from api.js
  // 4. On success, show a message in statusEl (add class "success")
  //    and consider resetting the form with event.target.reset()
  // 5. On failure, show an error message in statusEl (add class "error")

  // statusEl.textContent = "TODO: implement handleBookingSubmit() - already done";
  return submitBooking(event, statusEl);
}

async function submitBooking(event, statusEl) {
  const form = event.target;
  const submitButton = form.querySelector("button[type='submit']");
  const bookingData = {
    roomId: document.getElementById("room-select").value,
    clubName: document.getElementById("club-name").value.trim(),
    date: document.getElementById("date").value,
    startTime: document.getElementById("start-time").value,
    endTime: document.getElementById("end-time").value,
    purpose: document.getElementById("purpose").value.trim(),
  };
  bookingData.bookedBy = document.getElementById("booked-by").value.trim();

  statusEl.textContent = "";
  statusEl.className = "status-message";

  if (!form.reportValidity()) return;

  if (!bookingData.bookedBy) {
    statusEl.textContent = "Please enter your name.";
    statusEl.classList.add("error");
    document.getElementById("booked-by").focus();
    return;
  }

  if (!bookingData.clubName) {
    statusEl.textContent = "Please enter your club name.";
    statusEl.classList.add("error");
    document.getElementById("club-name").focus();
    return;
  }

  if (bookingData.endTime <= bookingData.startTime) {
    statusEl.textContent = "End time must be after start time.";
    statusEl.classList.add("error");
    document.getElementById("end-time").focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Saving booking...";
  try {
    // console.log("Stage 1 booking:", bookingData);
    if (editingBookingId) {
      await updateBooking(editingBookingId, bookingData);
      statusEl.textContent = "Booking updated.";
      statusEl.classList.add("success");
      return;
    }
    await createBooking(bookingData);
    statusEl.textContent = "Booking submitted.";
    statusEl.classList.add("success");
    form.reset();
  } catch (error) {
    statusEl.textContent = "Booking could not be saved. Please try again.";
    if (error.message) statusEl.textContent = error.message;
    statusEl.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Submit Booking";
    if (editingBookingId) submitButton.textContent = "Save Changes";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  populateRoomSelect();
  document
    .getElementById("booking-form")
    .addEventListener("submit", handleBookingSubmit);
});

async function loadBookingForEdit() {
  if (!editingBookingId) return;

  const bookings = await getBookings();
  const booking = bookings.find((booking) => booking.id === editingBookingId);
  if (!booking) throw new Error("Booking not found.");

  const fields = {
    "room-select": "roomId",
    "club-name": "clubName",
    "booked-by": "bookedBy",
    date: "date",
    "start-time": "startTime",
    "end-time": "endTime",
    purpose: "purpose",
  };

  for (const [id, field] of Object.entries(fields)) {
    document.getElementById(id).value = booking[field] || "";
  }

  document.querySelector("h1").textContent = "Edit Booking";
  document.querySelector("button[type='submit']").textContent = "Save Changes";
}
