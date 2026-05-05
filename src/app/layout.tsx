import type { Metadata } from "next";
import { Noto_Serif_TC } from "next/font/google";
import "./globals.css";

const notoSerifTC = Noto_Serif_TC({
  variable: "--font-noto-serif-tc",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "雲科斗六美食地圖",
  description: "國立雲林科技大學周邊特色餐廳探索地圖",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW" className={`${notoSerifTC.variable} h-full`}>
      <body
        className="min-h-full flex flex-col antialiased"
        style={{ color: '#2a1a0e', fontFamily: 'var(--font-noto-serif-tc), serif', fontWeight: 500 }}
      >
        {children}
      </body>
    </html>
  );
}
