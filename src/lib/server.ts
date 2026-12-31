import { createClient } from "@supabase/supabase-js";

export function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY.");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export function isOwner(request: Request) {
  const expected = process.env.MR0C_GETKEY_ADMIN_SECRET;
  const supplied = request.headers.get("x-mroc-admin-secret");
  return Boolean(expected && supplied && supplied.length === expected.length &&
    Buffer.from(supplied).equals(Buffer.from(expected)));
}
