// Central data access layer.
// Set useBackend to true when the SQL API endpoints are ready.
const apiConfig = {
  useBackend: false,
  baseUrl: "http://localhost:3000/api",
  endpoints: {
    events: "/events",
    customers: "/customers",
    bookings: "/bookings",
    venues: "/venues",
    eventTypes: "/event-types",
  },
};

function buildUrl(tableName, id = null) {
  const endpoint = apiConfig.endpoints[tableName];
  const recordPath = id ? "/" + id : "";
  return `${apiConfig.baseUrl}${endpoint}${recordPath}`;
}

async function requestFromBackend(method, tableName, id = null, body = null) {
  // All future backend requests go through this one function.
  const response = await fetch(buildUrl(tableName, id), {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : null,
  });

  if (!response.ok) {
    throw new Error(`Backend request failed: ${response.status} ${response.statusText}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function loadInitialData() {
  // With local sample data, state.js already has everything loaded.
  if (!apiConfig.useBackend) {
    return;
  }

  const [events, customers, bookings, venues, eventTypes] = await Promise.all([
    requestFromBackend("GET", "events"),
    requestFromBackend("GET", "customers"),
    requestFromBackend("GET", "bookings"),
    requestFromBackend("GET", "venues"),
    requestFromBackend("GET", "eventTypes"),
  ]);

  state.events = events;
  state.customers = customers;
  state.bookings = bookings;
  state.venues = venues;
  state.eventTypes = eventTypes;
}

async function createRecord(tableName, payload) {
  // Backend mode sends the payload to the API; local mode updates the in-memory array.
  if (apiConfig.useBackend) {
    const createdRecord = await requestFromBackend("POST", tableName, null, payload);
    if (tableName === "bookings" && !createdRecord.createdAt) {
      createdRecord.createdAt = state.nextBookingOrder++;
    }

    state[tableName].push(createdRecord);
    return createdRecord;
  }

  const createdRecord = {
    ...payload,
    id: getNextId(state[tableName]),
  };

  if (tableName === "bookings") {
    createdRecord.createdAt = state.nextBookingOrder++;
  }

  state[tableName].push(createdRecord);
  return createdRecord;
}

async function updateRecord(tableName, id, payload) {
  if (apiConfig.useBackend) {
    const existingRecord = state[tableName].find((record) => record.id === Number(id));
    const updatedRecord = {
      ...existingRecord,
      ...(await requestFromBackend("PUT", tableName, id, payload)),
    };

    state[tableName] = state[tableName].map((record) =>
      record.id === Number(id) ? updatedRecord : record
    );
    return updatedRecord;
  }

  const existingRecord = state[tableName].find((record) => record.id === Number(id));
  const updatedRecord = {
    ...existingRecord,
    ...payload,
    id: Number(id),
  };

  state[tableName] = state[tableName].map((record) =>
    record.id === Number(id) ? updatedRecord : record
  );
  return updatedRecord;
}

async function deleteRecord(tableName, id) {
  if (apiConfig.useBackend) {
    await requestFromBackend("DELETE", tableName, id);
  }

  state[tableName] = state[tableName].filter((record) => record.id !== Number(id));

  if (tableName === "events") {
    // Removing an event also removes its bookings in this prototype.
    state.bookings = state.bookings.filter((booking) => booking.eventId !== Number(id));
  }

  if (tableName === "customers") {
    // Removing a customer also removes their bookings in this prototype.
    state.bookings = state.bookings.filter((booking) => booking.customerId !== Number(id));
  }
}

globalThis.apiConfig = apiConfig;
globalThis.appApi = {
  loadInitialData,
  createRecord,
  updateRecord,
  deleteRecord,
};
