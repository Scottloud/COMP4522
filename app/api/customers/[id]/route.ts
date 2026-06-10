import { mapCustomerFromDb, mapCustomerToDb } from "@/lib/db/mappers";
import { getSupabase, jsonError } from "@/lib/db/route-client";

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const payload = await request.json();
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("customers")
    .update(mapCustomerToDb(payload))
    .eq("customer_id", Number(id))
    .select()
    .single();

  if (error) return jsonError(error.message);

  return Response.json(mapCustomerFromDb(data));
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const customerId = Number(id);
  const supabase = await getSupabase();

  const { data: bookings, error: bookingLookupError } = await supabase
    .from("customer_bookings")
    .select("booking_id")
    .eq("customer_id", customerId);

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
    .eq("customer_id", customerId);

  if (bookingError) return jsonError(bookingError.message);

  const { error } = await supabase.from("customers").delete().eq("customer_id", customerId);

  if (error) return jsonError(error.message);

  return new Response(null, { status: 204 });
}
