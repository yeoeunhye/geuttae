import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const description = "친구들과 모두 되는 날을 찾아요.";

export const metadata: Metadata = {
  title: { default: "그때", template: "%s | 그때" },
  description,
  applicationName: "그때",
  // 링크를 보냈을 때 메신저에 보이는 제목과 설명
  openGraph: {
    title: "그때",
    description,
    siteName: "그때",
    type: "website",
    locale: "ko_KR",
  },
};

export const viewport: Viewport = {
  // 아이폰의 둥근 모서리와 홈 막대 자리까지 화면을 쓴다. 여백은 화면마다 따로 둔다.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#12161c" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="antialiased">
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
