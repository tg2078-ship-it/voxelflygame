import type { Metadata } from "next";
import { VERSION } from "./airrun/data";
import "./globals.css";

export const metadata: Metadata = {
  title: `VOXEL AIRRUN ${VERSION} — 무한 항로`,
  description: "431개 모델로 만든 복셀 세계를 비행하세요. 22종의 기체로 13개 지역을 가로지르는 무한 비행과 3분 출격, 오늘의 항로에 도전할 수 있습니다.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
