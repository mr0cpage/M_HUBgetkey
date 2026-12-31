import { createClient } from "@supabase/supabase-js";

export function db() {
  // Vercel environment values can accidentally include surrounding quotes or
  // whitespace when pasted manually. Normalize those before creating the client.
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const url = rawUrl.trim().replace(/^["']|["']$/g, "").trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !key) {
    throw new Error("Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY.");
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL không hợp lệ. Cần URL dạng https://<project-ref>.supabase.co.");
  }
  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL phải bắt đầu bằng http:// hoặc https://.");
  }

  // Supabase's new sb_secret_* keys are API keys, not JWTs.
  // Keep the secret key in apikey without sending it as a Bearer JWT.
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
