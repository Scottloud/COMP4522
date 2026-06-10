// Temporary in-memory data used while the SQL backend is not connected.
// The API layer can replace these arrays with backend data later.
const eventTypes = [
  "Religious",
  "Music",
  "Stand-up Comedy",
  "Conference",
  "Workshop",
  "Networking",
];

const venues = [
  { id: 1, name: "Grand Hall", seatCapacity: 250 },
  { id: 2, name: "City Theatre", seatCapacity: 180 },
  { id: 3, name: "Expo Centre", seatCapacity: 500 },
  { id: 4, name: "Community Room", seatCapacity: 60 },
];

// Shared application state. The UI reads from and writes to these arrays through api.js.
globalThis.appState = {
  activeTab: "events",
  pendingDelete: null,
  eventTypes,
  venues,
  events: [
    {
      id: 1,
      name: "Calgary Tech Expo",
      type: "Conference",
      venueId: 3,
      start: "2026-07-10",
      end: "2026-07-12",
    },
    {
      id: 2,
      name: "Friday Night Stand-up",
      type: "Stand-up Comedy",
      venueId: 2,
      start: "2026-08-03",
      end: "2026-08-03",
    },
    {
      id: 3,
      name: "Summer Music Night",
      type: "Music",
      venueId: 1,
      start: "2026-08-21",
      end: "2026-08-21",
    },
  ],
  customers: [
    {
      id: 1,
      name: "Avery Johnson",
      phone: "403-555-0123",
      email: "avery@example.com",
      address: "123 River Road",
      paymentMethod: "Credit Card",
      paymentDetails: "Visa ending 4242",
    },
    {
      id: 2,
      name: "Mina Patel",
      phone: "587-555-0199",
      email: "mina@example.com",
      address: "44 Market Street",
      paymentMethod: "Debit Card",
      paymentDetails: "Debit ending 1188",
    },
  ],
  bookings: [
    {
      id: 1,
      eventId: 1,
      customerId: 1,
      dateTime: "2026-07-10T09:00",
      seats: 2,
      createdAt: 1,
    },
  ],
  nextBookingOrder: 2,
};
