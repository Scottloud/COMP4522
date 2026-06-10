// Central data access layer backed by Supabase through Next.js API routes.
const apiConfig = {
  useBackend: true,
  baseUrl: "/api",
  endpoints: {
    events: "/events",
    customers: "/customers",
    bookings: "/bookings",
    venues: "/venues",
    eventTypes: "/event-types",
    paymentMethods: "/payment-methods",
  },
};

function buildUrl(tableName, id = null) {
  const endpoint = apiConfig.endpoints[tableName];
  const recordPath = id ? "/" + id : "";
  return `${apiConfig.baseUrl}${endpoint}${recordPath}`;
}

async function requestFromBackend(method, tableName, id = null, body = null) {
  const response = await fetch(buildUrl(tableName, id), {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : null,
  });

  if (!response.ok) {
    let message = `Backend request failed: ${response.status} ${response.statusText}`;

    try {
      const errorBody = await response.json();
      if (errorBody.error) {
        message = errorBody.error;
      }
    } catch {
      // Keep the default message when the response is not JSON.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function loadInitialData() {
  if (!apiConfig.useBackend) {
    return;
  }

  const [events, customers, bookings, venues, eventTypes, paymentMethods] = await Promise.all([
    requestFromBackend("GET", "events"),
    requestFromBackend("GET", "customers"),
    requestFromBackend("GET", "bookings"),
    requestFromBackend("GET", "venues"),
    requestFromBackend("GET", "eventTypes"),
    requestFromBackend("GET", "paymentMethods"),
  ]);

  state.events = events;
  state.customers = customers;
  state.bookings = bookings;
  state.venues = venues;
  state.eventTypes = eventTypes;
  state.paymentMethods = paymentMethods;
}

async function createRecord(tableName, payload) {
  if (apiConfig.useBackend) {
    const createdRecord = await requestFromBackend("POST", tableName, null, payload);
    state[tableName].push(createdRecord);
    return createdRecord;
  }

  const createdRecord = {
    ...payload,
    id: getNextId(state[tableName]),
  };

  state[tableName].push(createdRecord);
  return createdRecord;
}

async function updateRecord(tableName, id, payload) {
  if (apiConfig.useBackend) {
    const updatedRecord = await requestFromBackend("PUT", tableName, id, payload);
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
    state.bookings = state.bookings.filter((booking) => booking.eventId !== Number(id));
  }

  if (tableName === "customers") {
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
