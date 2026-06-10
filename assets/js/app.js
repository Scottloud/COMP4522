// App-wide behavior that connects the page sections together.
function setActiveTab(tabName) {
  // Show one section at a time and update the active tab styling.
  state.activeTab = tabName;

  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("hidden", panel.id !== `${tabName}Panel`);
  });

  document.querySelectorAll(".tab-button").forEach((button) => {
    const isActive = button.dataset.tab === tabName;
    button.className = isActive
      ? "tab-button rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm"
      : "tab-button rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200";
  });
}

function renderAll() {
  // Refresh all visible counts, dropdowns, tables, and booking hints after data changes.
  renderCounts();
  renderEventTypeOptions();
  renderVenueOptions();
  renderPaymentMethodOptions();
  renderEventOptions();
  renderCustomerOptions();
  renderEvents();
  renderCustomers();
  renderBookings();
  renderBookingCapacityHint();
}

function requestDelete(tableName, id, label) {
  // Store the record to delete until the user confirms in the modal.
  state.pendingDelete = { tableName, id };
  document.getElementById("confirmMessage").textContent = `Are you sure you want to delete ${label}? This cannot be undone.`;
  document.getElementById("confirmDialog").classList.remove("hidden");
  document.getElementById("confirmDialog").classList.add("flex");
}

function closeDeleteDialog() {
  state.pendingDelete = null;
  document.getElementById("confirmDialog").classList.add("hidden");
  document.getElementById("confirmDialog").classList.remove("flex");
}

function handleTableAction(event) {
  // Table buttons use data-action attributes so rows do not need inline JavaScript.
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const actions = {
    "edit-event": () => editEvent(id),
    "edit-customer": () => editCustomer(id),
    "edit-booking": () => editBooking(id),
    "delete-event": () => requestDelete("events", id, findEvent(id)?.name || "this event"),
    "delete-customer": () => requestDelete("customers", id, findCustomer(id)?.name || "this customer"),
    "delete-booking": () => requestDelete("bookings", id, "this booking"),
  };

  actions[button.dataset.action]?.();
}

async function deletePendingRecord() {
  if (!state.pendingDelete) return;

  const { tableName, id } = state.pendingDelete;

  try {
    await appApi.deleteRecord(tableName, id);

    if (tableName === "events") {
      clearEventForm();
    }

    if (tableName === "customers") {
      clearCustomerForm();
    }

    if (tableName === "bookings") {
      clearBookingForm();
    }

    closeDeleteDialog();
    renderAll();
  } catch (error) {
    alert(error.message);
  }
}

function setupNavigation() {
  document.querySelectorAll(".tab-button").forEach((button) => {
    button.addEventListener("click", () => setActiveTab(button.dataset.tab));
  });
}

function setupTableActions() {
  document.getElementById("eventsTable").addEventListener("click", handleTableAction);
  document.getElementById("customersTable").addEventListener("click", handleTableAction);
  document.getElementById("bookingsTable").addEventListener("click", handleTableAction);
}

function setupDeleteDialog() {
  document.getElementById("confirmDelete").addEventListener("click", deletePendingRecord);
  document.getElementById("cancelDelete").addEventListener("click", closeDeleteDialog);
}

function setupEnterKeyGuard() {
  // Prevent accidentally saving a form when Enter is pressed inside an input field.
  document.querySelectorAll("form").forEach((form) => {
    form.addEventListener("keydown", (event) => {
      const isTextEntryInput = event.target.matches("input:not([type='submit']):not([type='button'])");

      if (event.key === "Enter" && isTextEntryInput) {
        event.preventDefault();
      }
    });
  });
}

function initApp() {
  // Attach event listeners, load data, then draw the initial UI.
  setupNavigation();
  setupTableActions();
  setupDeleteDialog();
  setupEnterKeyGuard();
  setupEventsUI();
  setupCustomersUI();
  setupBookingsUI();
  appApi
    .loadInitialData()
    .then(renderAll)
    .catch((error) => alert(error.message));
}

globalThis.setActiveTab = setActiveTab;
globalThis.renderAll = renderAll;
globalThis.requestDelete = requestDelete;

initApp();
