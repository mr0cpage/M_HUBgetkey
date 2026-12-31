import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "M HUB GETKEY", description: "MR0C key delivery portal" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>{children}</body></html>;
}
