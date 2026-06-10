// Shared helper functions used by Events, Customers, Bookings, and the app shell.
const state = globalThis.appState;

function getNextId(records) {
  return records.reduce((max, record) => Math.max(max, record.id), 0) + 1;
}

function escapeHtml(value) {
  // Prevent user-entered text from being treated as HTML inside table rows.
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  if (!value) return "Not set";

  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "Not set";

  const [date, time = ""] = String(value).split("T");
  const formattedDate = formatDate(date);
  const [hour = "0", minute = "00"] = time.split(":");
  const hourNumber = Number(hour);
  const displayHour = hourNumber % 12 || 12;
  const period = hourNumber >= 12 ? "PM" : "AM";

  return `${formattedDate} at ${displayHour}:${minute.padStart(2, "0")} ${period}`;
}

function findEvent(id) {
  return state.events.find((event) => event.id === Number(id));
}

function findCustomer(id) {
  return state.customers.find((customer) => customer.id === Number(id));
}

function findVenue(id) {
  return state.venues.find((venue) => venue.id === Number(id));
}

function getBookedSeats(eventId, ignoredBookingId = null) {
  // When editing a booking, ignore that booking's current seats to avoid double-counting.
  return state.bookings
    .filter((booking) => booking.eventId === Number(eventId) && booking.id !== Number(ignoredBookingId))
    .reduce((total, booking) => total + booking.seats, 0);
}

function getAvailableSeats(eventId, ignoredBookingId = null) {
  const event = findEvent(eventId);
  const venue = event ? findVenue(event.venueId) : null;

  if (!venue) return 0;

  return venue.seatCapacity - getBookedSeats(eventId, ignoredBookingId);
}

function getEventTypeDescription(code) {
  return state.eventTypes.find((type) => type.code === code)?.description ?? code;
}

function getPaymentMethodDescription(code) {
  return state.paymentMethods.find((method) => method.code === code)?.description ?? code;
}

function renderCounts() {
  document.getElementById("eventCount").textContent = state.events.length;
  document.getElementById("customerCount").textContent = state.customers.length;
  document.getElementById("bookingCount").textContent = state.bookings.length;
}

globalThis.getNextId = getNextId;
globalThis.escapeHtml = escapeHtml;
globalThis.formatDate = formatDate;
globalThis.formatDateTime = formatDateTime;
globalThis.findEvent = findEvent;
globalThis.findCustomer = findCustomer;
globalThis.findVenue = findVenue;
globalThis.getBookedSeats = getBookedSeats;
globalThis.getAvailableSeats = getAvailableSeats;
globalThis.getEventTypeDescription = getEventTypeDescription;
globalThis.getPaymentMethodDescription = getPaymentMethodDescription;
globalThis.renderCounts = renderCounts;
