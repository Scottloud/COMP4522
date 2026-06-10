import { mapPaymentMethodFromDb } from "@/lib/db/mappers";
import { getSupabase, jsonError } from "@/lib/db/route-client";

export async function GET() {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("ref_payment_methods")
    .select("*")
    .order("payment_method_code");

  if (error) return jsonError(error.message);

  return Response.json((data ?? []).map(mapPaymentMethodFromDb));
}
