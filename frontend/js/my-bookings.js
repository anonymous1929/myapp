// my-bookings.js
//
// Renders the list of bookings on my-bookings.html and lets the
// user cancel a booking. Use rooms.js as your reference.

async function renderBookings() {
  const container = document.getElementById("bookings-list");

  // TODO:
  // 1. Call getBookings() from api.js
  // 2. If there are no bookings, show a friendly message
  // 3. Otherwise, build one .booking-item div per booking, each with:
  //    - room name / id, club name, date, start-end time, purpose
  //    - a "Cancel" button with a data-id attribute set to the booking id
  // 4. Set container.innerHTML to the joined HTML
  // 5. Attach click listeners to each "Cancel" button that call
  //    handleCancelClick(bookingId)

  // container.innerHTML = "<p>TODO: implement renderBookings()</p> - already done";
  try {
    const bookings = await getBookings();
    const rooms = await getRooms();
    container.replaceChildren();

    if (bookings.length === 0) {
      container.innerHTML = "<p>No bookings yet.</p>";
      return;
    }

    for (const booking of bookings) {
      const room = rooms.find((room) => room.id === booking.roomId);
      const item = document.createElement("div");
      item.className = "booking-item";

      const details = document.createElement("div");
      const title = document.createElement("h2");
      title.textContent = room ? room.name : booking.roomId;
      details.appendChild(title);

      for (const [label, value] of [
        ["Booked by", booking.bookedBy || "Not provided"],
        ["Club", booking.clubName],
        ["Date", booking.date],
        ["Time", `${booking.startTime} – ${booking.endTime}`],
        ["Purpose", booking.purpose],
      ]) {
        const line = document.createElement("p");
        const heading = document.createElement("strong");
        heading.textContent = `${label}: `;
        line.append(heading, document.createTextNode(value));
        details.appendChild(line);
      }

      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.textContent = "Cancel";
      cancelButton.dataset.id = booking.id;
      cancelButton.setAttribute("aria-label", `Cancel ${booking.clubName}'s booking for ${room ? room.name : booking.roomId} on ${booking.date}`);
      cancelButton.addEventListener("click", async () => {
        cancelButton.disabled = true;
        await handleCancelClick(cancelButton.dataset.id);
        cancelButton.disabled = false;
      });

      item.append(details, cancelButton);
      const editLink = document.createElement("a");
      editLink.href = `booking.html?bookingId=${encodeURIComponent(booking.id)}`;
      editLink.className = "edit-booking";
      editLink.textContent = "Edit Booking";
      details.appendChild(editLink);
      container.appendChild(item);
    }
  } catch (error) {
    container.textContent = "Bookings could not be loaded. Please reload the page.";
  }
}

async function handleCancelClick(bookingId) {
  // TODO:
  // 1. Call deleteBooking(bookingId) from api.js
  // 2. Re-render the bookings list (call renderBookings() again)
  try {
    await deleteBooking(bookingId);
    await renderBookings();
    const nextTarget = document.querySelector(".booking-item button");
    if (nextTarget) nextTarget.focus();
  } catch (error) {
    document.getElementById("bookings-list").textContent = "Booking could not be canceled. Please reload the page and try again.";
  }
}

document.addEventListener("DOMContentLoaded", renderBookings);
