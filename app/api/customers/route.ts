import { mapCustomerFromDb, mapCustomerToDb } from "@/lib/db/mappers";
import { getSupabase, jsonError } from "@/lib/db/route-client";

export async function GET() {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .order("customer_id");

  if (error) return jsonError(error.message);

  return Response.json((data ?? []).map(mapCustomerFromDb));
}

export async function POST(request: Request) {
  const payload = await request.json();
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("customers")
    .insert(mapCustomerToDb(payload))
    .select()
    .single();

  if (error) return jsonError(error.message);

  return Response.json(mapCustomerFromDb(data), { status: 201 });
}
