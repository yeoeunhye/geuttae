/**
 * 배포한 사이트 주소. 복사하는 링크와 미리보기가 모두 이 주소를 쓴다.
 * 개발 중이거나 값이 없으면 null이고, 그때는 지금 열려 있는 주소를 쓴다.
 */
export const SITE_ORIGIN =
  process.env.NODE_ENV === "production"
    ? toOrigin(process.env.NEXT_PUBLIC_SITE_URL)
    : null;

function toOrigin(raw: string | undefined) {
  const value = raw?.trim();
  if (!value) return null;
  try {
    // https://를 빼고 적거나 끝에 /를 붙여도 받아 준다.
    return new URL(/^https?:\/\//.test(value) ? value : `https://${value}`)
      .origin;
  } catch {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL이 주소 모양이 아닙니다: "${value}". 예: https://example.com`,
    );
  }
}
