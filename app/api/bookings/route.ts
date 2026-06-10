import { mapBookingFromDb, mapBookingToDb } from "@/lib/db/mappers";
import { getSupabase, jsonError } from "@/lib/db/route-client";

export async function GET() {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("customer_bookings")
    .select("*")
    .order("booking_made_date");

  if (error) return jsonError(error.message);

  return Response.json((data ?? []).map(mapBookingFromDb));
}

export async function POST(request: Request) {
  const payload = await request.json();
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("customer_bookings")
    .insert(mapBookingToDb(payload, true))
    .select()
    .single();

  if (error) return jsonError(error.message);

  return Response.json(mapBookingFromDb(data), { status: 201 });
}
