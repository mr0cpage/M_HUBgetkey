import { NextResponse } from "next/server";
import { db } from "@/lib/server";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = db();
    const { data: settings, error: settingsError } = await supabase
      .from("getkey_settings").select("mode,enabled").eq("id", 1).maybeSingle();
    if (settingsError) throw settingsError;
    if (!settings || !settings.enabled) return NextResponse.json({ error: "GET KEY hiện đang tạm khóa." }, { status: 403 });

    if (settings.mode === "link4m") {
      const { data, error } = await supabase.from("license_shortlinks")
        .select("short_url,license_id").eq("source", "link4m").limit(500);
      if (error) throw error;
      const rows = (data ?? []).filter((x) => { try { const url = new URL(x.short_url); return url.protocol === "https:" || url.protocol === "http:"; } catch { return false; } });
      if (!rows.length) return NextResponse.json({ error: "Chưa có Link4M khả dụng trong SV Key Manager." }, { status: 404 });
      const item = rows[Math.floor(Math.random() * rows.length)];
      return NextResponse.json({ mode: "link4m", result: item.short_url });
    }

    // Only keys explicitly placed in the dedicated free pool can be exposed.
    // Never sample all active licenses: that could disclose paid/customer keys.
    const { data: pool, error: poolError } = await supabase.from("getkey_free_pool")
      .select("license_key").eq("enabled", true).limit(500);
    if (poolError) throw poolError;
    const allowedKeys = (pool ?? []).map((x) => x.license_key).filter((x) => typeof x === "string");
    if (!allowedKeys.length) return NextResponse.json({ error: "Chủ server chưa thêm Key Free vào danh sách phát." }, { status: 404 });
    const { data, error } = await supabase.from("license_keys")
      .select("key,status,is_permanent,expires_at").in("key", allowedKeys).eq("status", "active");
    if (error) throw error;
    const now = Date.now();
    const rows = (data ?? []).filter((x) => x.is_permanent || !x.expires_at || new Date(x.expires_at).getTime() > now);
    if (!rows.length) return NextResponse.json({ error: "Danh sách Key Free không có key còn hiệu lực." }, { status: 404 });
    const item = rows[Math.floor(Math.random() * rows.length)];
    return NextResponse.json({ mode: "key_free", result: item.key });
  } catch (error) {
    console.error("GETKEY_ERROR", error);
    return NextResponse.json({ error: "Không thể kết nối SV Key Manager. Kiểm tra cấu hình Supabase và schema." }, { status: 500 });
  }
}
