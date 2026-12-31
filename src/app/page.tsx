"use client";
import { useState } from "react";
export default function Home() {
  const [result, setResult] = useState("");
  const [mode, setMode] = useState("");
  const [busy, setBusy] = useState(false);
  async function getKey() {
    setBusy(true); setResult(""); setMode("");
    try {
      const response = await fetch("/api/getkey", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "GET KEY thất bại.");
      setResult(data.result); setMode(data.mode);
    } catch (error) { setResult(error instanceof Error ? error.message : "Lỗi không xác định."); }
    finally { setBusy(false); }
  }
  return <main className="shell"><nav><div className="brand"><span className="brand-mark">M</span> M HUB <b>GETKEY</b></div><a href="/admin" className="admin-link">OWNER</a></nav><section className="hero"><div className="eyebrow">MR0C KEY DELIVERY SYSTEM</div><h1>GET YOUR<br/><span>ACCESS KEY.</span></h1><p>Nhận đường dẫn Link4M hoặc Key Free do chủ server cấu hình.</p><button className="primary" onClick={getKey} disabled={busy}>{busy ? "ĐANG LẤY..." : "GET KEY"}</button>{result && <div className="result"><small>{mode === "link4m" ? "YOUR LINK4M" : mode === "key_free" ? "YOUR FREE KEY" : "THÔNG BÁO"}</small><div className="result-value">{result}</div>{mode === "link4m" && <a className="open-link" href={result} target="_blank" rel="noreferrer">MỞ LINK ↗</a>}{mode === "key_free" && <button className="copy" onClick={() => navigator.clipboard?.writeText(result)}>COPY KEY</button>}</div>}</section><footer>© {new Date().getFullYear()} M HUB · POWERED BY MR0C SV KEY MANAGER</footer></main>;
}
