import { createClient } from "@supabase/supabase-js";

// Accepts the project URL even if it was pasted with a trailing slash or /rest/v1
function cleanUrl(u) {
  return String(u || "").trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
}

export function getDb() {
  const url = cleanUrl(process.env.SUPABASE_URL);
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) throw new Error("Supabase environment variables are missing (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)");
  return createClient(url, key, { auth: { persistSession: false } });
}
