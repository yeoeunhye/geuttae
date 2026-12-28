import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import {
  SERVICE_DESCRIPTION,
  SERVICE_NAME,
} from "@/frontend/features/link-preview/preview-text";
import { SITE_ORIGIN } from "@/frontend/lib/site-origin";
import "@/frontend/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: SITE_ORIGIN,
  title: { default: SERVICE_NAME, template: `%s | ${SERVICE_NAME}` },
  description: SERVICE_DESCRIPTION,
  applicationName: SERVICE_NAME,
  // 메모에 적힌 숫자나 주소를 아이폰이 저절로 링크로 바꾸지 않게 한다.
  formatDetection: { telephone: false, date: false, address: false, email: false },
  // 링크를 보냈을 때 메신저에 보이는 제목과 설명
  openGraph: {
    title: SERVICE_NAME,
    description: SERVICE_DESCRIPTION,
    siteName: SERVICE_NAME,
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
