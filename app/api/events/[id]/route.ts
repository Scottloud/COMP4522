import { mapEventFromDb, mapEventToDb } from "@/lib/db/mappers";
import { getSupabase, jsonError } from "@/lib/db/route-client";

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const payload = await request.json();
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("events")
    .update(mapEventToDb(payload))
    .eq("event_id", Number(id))
    .select()
    .single();

  if (error) return jsonError(error.message);

  return Response.json(mapEventFromDb(data));
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const eventId = Number(id);
  const supabase = await getSupabase();

  const { data: bookings, error: bookingLookupError } = await supabase
    .from("customer_bookings")
    .select("booking_id")
    .eq("event_id", eventId);

  if (bookingLookupError) return jsonError(bookingLookupError.message);

  const bookingIds = (bookings ?? []).map((booking) => booking.booking_id);

  if (bookingIds.length > 0) {
    const { error: paymentError } = await supabase
      .from("booking_payments")
      .delete()
      .in("booking_id", bookingIds);

    if (paymentError) return jsonError(paymentError.message);
  }

  const { error: bookingError } = await supabase
    .from("customer_bookings")
    .delete()
    .eq("event_id", eventId);

  if (bookingError) return jsonError(bookingError.message);

  const { error } = await supabase.from("events").delete().eq("event_id", eventId);

  if (error) return jsonError(error.message);

  return new Response(null, { status: 204 });
}
