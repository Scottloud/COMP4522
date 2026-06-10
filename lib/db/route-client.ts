import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export async function getSupabase() {
  return createClient(await cookies());
}

export function jsonError(message: string, status = 500) {
  return Response.json({ error: message }, { status });
}
