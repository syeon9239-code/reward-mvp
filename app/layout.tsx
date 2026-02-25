import type { Metadata } from "next";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "리워드 이벤트 MVP",
  description: "채소 리워드 카드팩 이벤트"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
