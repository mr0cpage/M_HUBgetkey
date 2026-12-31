import { NextResponse } from "next/server";
import { db, isOwner } from "@/lib/server";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isOwner(request)) return NextResponse.json({ error: "Owner authentication required." }, { status: 401 });
  try {
    const { data, error } = await db().from("getkey_settings").select("mode,enabled,updated_at").eq("id", 1).single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    console.error("GETKEY_ADMIN_READ", error);
    return NextResponse.json({ error: "Không đọc được cấu hình. Hãy chạy file SQL migration." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isOwner(request)) return NextResponse.json({ error: "Owner authentication required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (!["link4m", "key_free"].includes(body.mode) || typeof body.enabled !== "boolean") {
    return NextResponse.json({ error: "Cấu hình không hợp lệ." }, { status: 400 });
  }
  try {
    const { data, error } = await db().from("getkey_settings")
      .upsert({ id: 1, mode: body.mode, enabled: body.enabled, updated_at: new Date().toISOString() })
      .select("mode,enabled,updated_at").single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    console.error("GETKEY_ADMIN_WRITE", error);
    return NextResponse.json({ error: "Không lưu được cấu hình. Kiểm tra migration Supabase." }, { status: 500 });
  }
}
