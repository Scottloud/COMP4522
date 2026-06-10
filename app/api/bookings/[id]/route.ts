import { mapBookingFromDb, mapBookingToDb } from "@/lib/db/mappers";
import { getSupabase, jsonError } from "@/lib/db/route-client";

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const payload = await request.json();
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("customer_bookings")
    .update(mapBookingToDb(payload))
    .eq("booking_id", Number(id))
    .select()
    .single();

  if (error) return jsonError(error.message);

  return Response.json(mapBookingFromDb(data));
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const bookingId = Number(id);
  const supabase = await getSupabase();

  const { error: paymentError } = await supabase
    .from("booking_payments")
    .delete()
    .eq("booking_id", bookingId);

  if (paymentError) return jsonError(paymentError.message);

  const { error } = await supabase
    .from("customer_bookings")
    .delete()
    .eq("booking_id", bookingId);

  if (error) return jsonError(error.message);

  return new Response(null, { status: 204 });
}
