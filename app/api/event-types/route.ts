import { mapEventTypeFromDb } from "@/lib/db/mappers";
import { getSupabase, jsonError } from "@/lib/db/route-client";

export async function GET() {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("ref_event_types")
    .select("*")
    .order("event_type_code");

  if (error) return jsonError(error.message);

  return Response.json((data ?? []).map(mapEventTypeFromDb));
}
