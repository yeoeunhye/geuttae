import { drawPreview } from "@/frontend/features/link-preview/preview-image";

/**
 * 서비스 기본 미리보기 그림. 파일 이름이 opengraph-image.tsx이면 Next.js가 주소를 마음대로 정해서
 * 버전을 붙일 수 없다. 그래서 일반 주소로 만들고, 주소는 layout.tsx가 넣는다.
 */
export function GET() {
  return drawPreview(null);
}
