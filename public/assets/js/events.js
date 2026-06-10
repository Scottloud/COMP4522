// Event UI: renders event dropdowns/table and handles add, edit, and update actions.
function renderEventTypeOptions() {
  document.getElementById("eventType").innerHTML = state.eventTypes
    .map(
      (type) =>
        `<option value="${escapeHtml(type.code)}">${escapeHtml(type.description)}</option>`
    )
    .join("");
}

function renderVenueOptions() {
  document.getElementById("eventVenue").innerHTML = state.venues
    .map(
      (venue) =>
        `<option value="${venue.id}">${escapeHtml(venue.name)} - ${venue.seatCapacity} seats</option>`
    )
    .join("");
}

function renderEvents() {
  // Show venue capacity and remaining seats beside each event.
  const table = document.getElementById("eventsTable");

  if (state.events.length === 0) {
    table.innerHTML = `<tr><td colspan="6" class="px-5 py-8 text-center text-slate-500">No events yet. Add one with the form.</td></tr>`;
    return;
  }

  table.innerHTML = state.events
    .map((event) => {
      const venue = findVenue(event.venueId);
      const availableSeats = getAvailableSeats(event.id);

      return `
        <tr class="hover:bg-slate-50">
          <td class="px-5 py-4 font-medium text-slate-950">${escapeHtml(event.name)}</td>
          <td class="px-5 py-4 text-slate-600">${escapeHtml(getEventTypeDescription(event.type))}</td>
          <td class="px-5 py-4 text-slate-600">
            <div>${escapeHtml(venue?.name || "Venue not found")}</div>
            <div class="text-slate-500">${venue?.seatCapacity || 0} total seats</div>
          </td>
          <td class="px-5 py-4 text-slate-600">${availableSeats} seats left</td>
          <td class="px-5 py-4 text-slate-600">${formatDate(event.start)} - ${formatDate(event.end)}</td>
          <td class="px-5 py-4 text-right">
            <button class="mr-2 font-semibold text-indigo-600 hover:text-indigo-800" data-action="edit-event" data-id="${event.id}">Edit</button>
            <button class="font-semibold text-red-600 hover:text-red-800" data-action="delete-event" data-id="${event.id}">Delete</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function clearEventForm() {
  document.getElementById("eventForm").reset();
  document.getElementById("eventId").value = "";
  document.getElementById("eventSubmit").textContent = "Add Event";
}

function startNewEvent() {
  // Reset the form so the next submit creates a new event instead of updating one.
  setActiveTab("events");
  clearEventForm();
  document.getElementById("eventForm").scrollIntoView({ behavior: "smooth", block: "start" });
  document.getElementById("eventName").focus();
}

function editEvent(id) {
  // Load an existing event into the form for editing.
  const event = findEvent(id);
  if (!event) return;

  setActiveTab("events");
  document.getElementById("eventId").value = event.id;
  document.getElementById("eventName").value = event.name;
  document.getElementById("eventType").value = event.type;
  document.getElementById("eventVenue").value = event.venueId;
  document.getElementById("eventStart").value = event.start;
  document.getElementById("eventEnd").value = event.end;
  document.getElementById("eventSubmit").textContent = "Update Event";
}

async function saveEvent(formEvent) {
  formEvent.preventDefault();

  const id = Number(document.getElementById("eventId").value);
  const payload = {
    name: document.getElementById("eventName").value.trim(),
    type: document.getElementById("eventType").value,
    venueId: Number(document.getElementById("eventVenue").value),
    start: document.getElementById("eventStart").value,
    end: document.getElementById("eventEnd").value,
  };
  const selectedVenue = findVenue(payload.venueId);
  const alreadyBookedSeats = id ? getBookedSeats(id) : 0;

  // Do not allow switching to a smaller venue if existing bookings exceed capacity.
  if (selectedVenue && alreadyBookedSeats > selectedVenue.seatCapacity) {
    alert(
      `This event already has ${alreadyBookedSeats} booked seats, which is more than ${selectedVenue.name}'s ${selectedVenue.seatCapacity} seat capacity.`
    );
    return;
  }

  try {
    if (id) {
      await appApi.updateRecord("events", id, payload);
    } else {
      await appApi.createRecord("events", payload);
    }

    clearEventForm();
    renderAll();
  } catch (error) {
    alert(error.message);
  }
}

function setupEventsUI() {
  // Attach all event-section listeners once during app startup.
  renderEventTypeOptions();
  renderVenueOptions();
  document.getElementById("eventForm").addEventListener("submit", saveEvent);
  document.getElementById("clearEventForm").addEventListener("click", clearEventForm);
  document.getElementById("newEventButton").addEventListener("click", startNewEvent);
  document.getElementById("newEventFormButton").addEventListener("click", startNewEvent);
}

globalThis.renderEventTypeOptions = renderEventTypeOptions;
globalThis.renderVenueOptions = renderVenueOptions;
globalThis.renderEvents = renderEvents;
globalThis.clearEventForm = clearEventForm;
globalThis.startNewEvent = startNewEvent;
globalThis.editEvent = editEvent;
globalThis.setupEventsUI = setupEventsUI;
