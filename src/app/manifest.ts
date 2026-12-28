import type { MetadataRoute } from "next";
import {
  SERVICE_DESCRIPTION,
  SERVICE_NAME,
} from "@/frontend/features/link-preview/preview-text";

const ICONS = [192, 512].map((size) => ({
  src: `/icon-${size}.png`,
  sizes: `${size}x${size}`,
  type: "image/png",
}));

/** 안드로이드 홈 화면에 추가했을 때의 이름과 아이콘 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SERVICE_NAME,
    short_name: SERVICE_NAME,
    description: SERVICE_DESCRIPTION,
    lang: "ko",
    // 앱처럼 따로 열면 아이폰은 저장 공간을 나눠서, 들어가 있던 방을 잊는다. 지금처럼 브라우저로 연다.
    // start_url은 일부러 비운다. 방에서 추가하면 첫 화면이 아니라 그 방이 열린다.
    display: "browser",
    // 휴대폰이 동그라미나 둥근 네모로 잘라도 되는 그림이라 두 용도에 함께 쓴다.
    icons: [
      ...ICONS.map((icon) => ({ ...icon, purpose: "any" as const })),
      ...ICONS.map((icon) => ({ ...icon, purpose: "maskable" as const })),
    ],
  };
}
