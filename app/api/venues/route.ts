import { mapVenueFromDb } from "@/lib/db/mappers";
import { getSupabase, jsonError } from "@/lib/db/route-client";

export async function GET() {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("venues")
    .select("*")
    .order("venue_id");

  if (error) return jsonError(error.message);

  return Response.json((data ?? []).map(mapVenueFromDb));
}
