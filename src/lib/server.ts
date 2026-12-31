import { createClient } from "@supabase/supabase-js";

export function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY.");

  // Supabase's new sb_secret_* keys are API keys, not JWTs.
  // Older supabase-js releases may also send them as Authorization: Bearer,
  // which can cause authentication failures. Keep the key only in apikey.
  const fetchWithSecretKey: typeof fetch = (input, init) => {
    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined)
    );
    if (key.startsWith("sb_secret_")) headers.delete("Authorization");
    return fetch(input, { ...init, headers });
  };

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false
    },
    global: { fetch: fetchWithSecretKey }
  });
}

export function isOwner(request: Request) {
  const expected = process.env.MR0C_GETKEY_ADMIN_SECRET;
  const supplied = request.headers.get("x-mroc-admin-secret");
  return Boolean(expected && supplied && supplied.length === expected.length &&
    Buffer.from(supplied).equals(Buffer.from(expected)));
}
