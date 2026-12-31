"use client";
import { useState } from "react";
type Config = { mode: "link4m" | "key_free"; enabled: boolean; updated_at?: string };
export default function Admin() {
  const [secret, setSecret] = useState(""); const [config, setConfig] = useState<Config | null>(null);
  const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  async function request(path: string, method = "GET", body?: unknown) {
    const response = await fetch(path, { method, headers: { "content-type": "application/json", "x-mroc-admin-secret": secret }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || "Request failed"); return data;
  }
  async function load() { setBusy(true); try { setConfig(await request("/api/admin/config")); setMessage("Đã xác thực Owner."); } catch (e) { setMessage(e instanceof Error ? e.message : "Lỗi"); } finally { setBusy(false); } }
  async function save(next: Config) { setBusy(true); try { setConfig(await request("/api/admin/config", "POST", next)); setMessage("Đã lưu cấu hình."); } catch (e) { setMessage(e instanceof Error ? e.message : "Lỗi"); } finally { setBusy(false); } }
  return <main className="shell admin-shell"><nav><a className="brand" href="/"><span className="brand-mark">M</span> M HUB <b>OWNER</b></a><a href="/" className="admin-link">WEBSITE ↗</a></nav><section className="admin-panel"><div className="eyebrow">OWNER CONTROL CENTER</div><h1>GETKEY<br/><span>SETTINGS.</span></h1>{!config ? <><p>Nhập Owner Secret đã đặt trong Vercel Environment Variables.</p><input type="password" value={secret} onChange={e => setSecret(e.target.value)} placeholder="MR0C_GETKEY_ADMIN_SECRET"/><button className="primary" disabled={!secret || busy} onClick={load}> {busy ? "ĐANG XÁC THỰC..." : "ĐĂNG NHẬP OWNER"} </button></> : <><label className="field-label">OUTPUT MODE</label><div className="mode-grid"><button className={config.mode === "link4m" ? "mode selected" : "mode"} onClick={() => save({...config, mode:"link4m"})}>LINK4M<small>Random short URL</small></button><button className={config.mode === "key_free" ? "mode selected" : "mode"} onClick={() => save({...config, mode:"key_free"})}>KEY FREE<small>Random active license</small></button></div><label className="toggle"><input type="checkbox" checked={config.enabled} onChange={e => save({...config, enabled:e.target.checked})}/> Cho phép người dùng GET KEY</label><button className="secondary" onClick={() => {setConfig(null);setSecret("");setMessage("Đã đăng xuất.");}}>ĐĂNG XUẤT</button></>}{message && <p className="message">{message}</p>}</section><footer>M HUB GETKEY · OWNER ONLY</footer></main>;
}
