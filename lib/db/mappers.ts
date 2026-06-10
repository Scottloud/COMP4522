function toDateOnly(value: string | null | undefined) {
  if (!value) return "";
  return value.slice(0, 10);
}

function toStartDateTime(date: string) {
  return `${date}T00:00:00`;
}

function toEndDateTime(date: string) {
  return `${date}T23:59:59`;
}

function toQueueOrder(bookingMadeDate: string, bookingId: number) {
  const timestamp = Date.parse(bookingMadeDate);
  return Number.isNaN(timestamp) ? bookingId : timestamp;
}

export function mapEventFromDb(row: Record<string, unknown>) {
  return {
    id: row.event_id as number,
    name: row.event_name as string,
    type: row.event_type_code as string,
    venueId: row.venue_id as number,
    start: toDateOnly(row.event_start_datetime as string),
    end: toDateOnly(row.event_end_datetime as string),
    basePrice: Number(row.event_base_price ?? 0),
    status: row.event_status as string,
  };
}

export function mapEventToDb(payload: Record<string, unknown>) {
  return {
    event_name: payload.name,
    event_type_code: payload.type,
    venue_id: payload.venueId,
    event_start_datetime: toStartDateTime(payload.start as string),
    event_end_datetime: toEndDateTime(payload.end as string),
    event_base_price: payload.basePrice ?? 0,
    event_status: payload.status ?? "Scheduled",
  };
}

export function mapCustomerFromDb(row: Record<string, unknown>) {
  return {
    id: row.customer_id as number,
    name: row.customer_name as string,
    phone: row.customer_phone as string,
    email: row.customer_email as string,
    address: row.customer_address as string,
    paymentMethod: row.payment_method_code as string,
    paymentDetails: row.customer_payment_method_details as string,
  };
}

export function mapCustomerToDb(payload: Record<string, unknown>) {
  return {
    customer_name: payload.name,
    customer_phone: payload.phone,
    customer_email: payload.email,
    customer_address: payload.address,
    payment_method_code: payload.paymentMethod,
    customer_payment_method_details: payload.paymentDetails,
  };
}

export function mapVenueFromDb(row: Record<string, unknown>) {
  return {
    id: row.venue_id as number,
    name: row.venue_name as string,
    address: row.venue_address as string,
    city: row.venue_city as string,
    province: row.venue_province as string,
    seatCapacity: row.venue_seat_capacity as number,
  };
}

export function mapEventTypeFromDb(row: Record<string, unknown>) {
  return {
    code: row.event_type_code as string,
    description: row.event_type_description as string,
  };
}

export function mapPaymentMethodFromDb(row: Record<string, unknown>) {
  return {
    code: row.payment_method_code as string,
    description: row.payment_method_description as string,
  };
}

export function mapBookingFromDb(row: Record<string, unknown>) {
  const bookingId = row.booking_id as number;
  const bookingMadeDate = row.booking_made_date as string;

  return {
    id: bookingId,
    eventId: row.event_id as number,
    customerId: row.customer_id as number,
    dateTime: row.event_datetime as string,
    seats: row.booking_seat_count as number,
    status: row.booking_status as string,
    notes: (row.booking_notes as string) ?? "",
    createdAt: toQueueOrder(bookingMadeDate, bookingId),
  };
}

export function mapBookingToDb(payload: Record<string, unknown>, isCreate = false) {
  const row: Record<string, unknown> = {
    event_id: payload.eventId,
    customer_id: payload.customerId,
    event_datetime: payload.dateTime,
    booking_seat_count: payload.seats,
    booking_status: payload.status ?? "Booked",
    booking_notes: payload.notes ?? "",
  };

  if (isCreate) {
    row.booking_made_date = new Date().toISOString();
  }

  return row;
}

export function getEventTypeDescription(
  eventTypes: Array<{ code: string; description: string }>,
  code: string
) {
  return eventTypes.find((type) => type.code === code)?.description ?? code;
}

export function getPaymentMethodDescription(
  paymentMethods: Array<{ code: string; description: string }>,
  code: string
) {
  return paymentMethods.find((method) => method.code === code)?.description ?? code;
}
