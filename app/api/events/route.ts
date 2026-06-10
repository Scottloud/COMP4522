import { mapEventFromDb, mapEventToDb } from "@/lib/db/mappers";
import { getSupabase, jsonError } from "@/lib/db/route-client";

export async function GET() {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("event_id");

  if (error) return jsonError(error.message);

  return Response.json((data ?? []).map(mapEventFromDb));
}

export async function POST(request: Request) {
  const payload = await request.json();
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("events")
    .insert(mapEventToDb(payload))
    .select()
    .single();

  if (error) return jsonError(error.message);

  return Response.json(mapEventFromDb(data), { status: 201 });
}
