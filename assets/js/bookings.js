// Booking UI: connects customers to events and enforces first-come-first-serve capacity.
function renderEventOptions() {
  const bookingEvent = document.getElementById("bookingEvent");

  bookingEvent.innerHTML = state.events
    .map((event) => {
      const availableSeats = getAvailableSeats(event.id, document.getElementById("bookingId").value);
      return `<option value="${event.id}">${escapeHtml(event.name)} - ${availableSeats} seats left</option>`;
    })
    .join("");
}

function renderCustomerOptions() {
  document.getElementById("bookingCustomer").innerHTML = state.customers
    .map((customer) => `<option value="${customer.id}">${escapeHtml(customer.name)}</option>`)
    .join("");
}

function splitDateTime(dateTime) {
  // The form uses separate date and time inputs, while the record stores one datetime string.
  const [date = "", time = "09:00"] = String(dateTime || "").split("T");
  return {
    date,
    time: time.slice(0, 5),
  };
}

function getBookingDateTime() {
  const date = document.getElementById("bookingDate").value;
  const time = document.getElementById("bookingTime").value;
  return `${date}T${time}`;
}

function syncBookingDateFields(resetDate = false) {
  // Keep booking dates inside the selected event's start/end date range.
  const selectedEvent = findEvent(document.getElementById("bookingEvent").value);
  const bookingDate = document.getElementById("bookingDate");
  const bookingTime = document.getElementById("bookingTime");

  if (!selectedEvent) return;

  bookingDate.min = selectedEvent.start;
  bookingDate.max = selectedEvent.end;

  if (resetDate || !bookingDate.value) {
    bookingDate.value = selectedEvent.start;
  }

  if (!bookingTime.value) {
    bookingTime.value = "09:00";
  }
}

function renderBookingCapacityHint() {
  const selectedEventId = Number(document.getElementById("bookingEvent").value);
  const bookingId = Number(document.getElementById("bookingId").value);
  const selectedEvent = findEvent(selectedEventId);
  const venue = selectedEvent ? findVenue(selectedEvent.venueId) : null;
  const availableSeats = getAvailableSeats(selectedEventId, bookingId);
  const hint = document.getElementById("bookingCapacityHint");

  if (!selectedEvent || !venue) {
    hint.textContent = "Choose an event to see remaining seat capacity.";
    return;
  }

  syncBookingDateFields();
  hint.textContent = `${venue.name} has ${venue.seatCapacity} total seats. ${availableSeats} are currently available on a first-come-first-serve basis.`;
}

function renderBookings() {
  // Sort by createdAt to display the first-come-first-serve queue.
  const table = document.getElementById("bookingsTable");

  if (state.bookings.length === 0) {
    table.innerHTML = `<tr><td colspan="6" class="px-5 py-8 text-center text-slate-500">No bookings yet. Add one with the form.</td></tr>`;
    return;
  }

  table.innerHTML = [...state.bookings]
    .sort((first, second) => first.createdAt - second.createdAt)
    .map((booking) => {
      const event = findEvent(booking.eventId);
      const customer = findCustomer(booking.customerId);

      return `
        <tr class="hover:bg-slate-50">
          <td class="px-5 py-4 font-medium text-slate-950">${escapeHtml(event?.name || "Deleted event")}</td>
          <td class="px-5 py-4 text-slate-600">${escapeHtml(customer?.name || "Deleted customer")}</td>
          <td class="px-5 py-4 text-slate-600">${formatDateTime(booking.dateTime)}</td>
          <td class="px-5 py-4 text-slate-600">${booking.seats}</td>
          <td class="px-5 py-4 text-slate-600">#${booking.createdAt}</td>
          <td class="px-5 py-4 text-right">
            <button class="mr-2 font-semibold text-indigo-600 hover:text-indigo-800" data-action="edit-booking" data-id="${booking.id}">Edit</button>
            <button class="font-semibold text-red-600 hover:text-red-800" data-action="delete-booking" data-id="${booking.id}">Delete</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function clearBookingForm() {
  document.getElementById("bookingForm").reset();
  document.getElementById("bookingId").value = "";
  document.getElementById("bookingSubmit").textContent = "Add Booking";
  renderEventOptions();
  syncBookingDateFields(true);
  renderBookingCapacityHint();
}

function startNewBooking() {
  // Reset the form so the next submit creates a new booking.
  setActiveTab("bookings");
  clearBookingForm();
  document.getElementById("bookingForm").scrollIntoView({ behavior: "smooth", block: "start" });
  document.getElementById("bookingEvent").focus();
}

function editBooking(id) {
  // Load an existing booking into the form for editing.
  const booking = state.bookings.find((record) => record.id === Number(id));
  if (!booking) return;
  const { date, time } = splitDateTime(booking.dateTime);

  setActiveTab("bookings");
  document.getElementById("bookingId").value = booking.id;
  renderEventOptions();
  document.getElementById("bookingEvent").value = booking.eventId;
  document.getElementById("bookingCustomer").value = booking.customerId;
  document.getElementById("bookingDate").value = date;
  document.getElementById("bookingTime").value = time;
  document.getElementById("bookingSeatCount").value = booking.seats;
  document.getElementById("bookingSubmit").textContent = "Update Booking";
  syncBookingDateFields();
  renderBookingCapacityHint();
}

async function saveBooking(formEvent) {
  formEvent.preventDefault();

  const id = Number(document.getElementById("bookingId").value);
  const seats = Number(document.getElementById("bookingSeatCount").value);
  const eventId = Number(document.getElementById("bookingEvent").value);
  const selectedEvent = findEvent(eventId);
  const bookingDate = document.getElementById("bookingDate").value;
  const availableSeats = getAvailableSeats(eventId, id);

  // Bookings must happen during the event date range and cannot exceed remaining seats.
  if (selectedEvent && (bookingDate < selectedEvent.start || bookingDate > selectedEvent.end)) {
    alert(`Choose a booking date between ${formatDate(selectedEvent.start)} and ${formatDate(selectedEvent.end)}.`);
    return;
  }

  if (seats > availableSeats) {
    alert(`Only ${availableSeats} seats are available for this event.`);
    return;
  }

  const payload = {
    eventId,
    customerId: Number(document.getElementById("bookingCustomer").value),
    dateTime: getBookingDateTime(),
    seats,
  };

  try {
    if (id) {
      await appApi.updateRecord("bookings", id, payload);
    } else {
      await appApi.createRecord("bookings", payload);
    }

    clearBookingForm();
    renderAll();
  } catch (error) {
    alert(error.message);
  }
}

function setupBookingsUI() {
  // Attach all booking-section listeners once during app startup.
  document.getElementById("bookingForm").addEventListener("submit", saveBooking);
  document.getElementById("clearBookingForm").addEventListener("click", clearBookingForm);
  document.getElementById("newBookingButton").addEventListener("click", startNewBooking);
  document.getElementById("newBookingFormButton").addEventListener("click", startNewBooking);
  document.getElementById("bookingEvent").addEventListener("change", () => {
    syncBookingDateFields(true);
    renderBookingCapacityHint();
  });
}

globalThis.renderEventOptions = renderEventOptions;
globalThis.renderCustomerOptions = renderCustomerOptions;
globalThis.renderBookingCapacityHint = renderBookingCapacityHint;
globalThis.renderBookings = renderBookings;
globalThis.clearBookingForm = clearBookingForm;
globalThis.startNewBooking = startNewBooking;
globalThis.editBooking = editBooking;
globalThis.setupBookingsUI = setupBookingsUI;
