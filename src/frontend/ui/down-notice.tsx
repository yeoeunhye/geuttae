import { CopyList, type ToastAbove } from "./copy-list";

const CONTACT_EMAIL = "26_32@bssm.hs.kr";

export const DOWN_TITLE = "지금 잠깐 쓸 수 없어요.";
export const DOWN_RETRY = `${DOWN_TITLE} 잠시 뒤에 다시 눌러 주세요.`;

/** 서버가 DB에 연결하지 못했을 때의 안내와 연락할 이메일 */
export function DownNotice({
  title = DOWN_TITLE,
  toastAbove,
}: {
  /** 화면 제목으로 이미 말했으면 비워 둔다. */
  title?: string;
  toastAbove: ToastAbove;
}) {
  return (
    <>
      <p role="alert">{title} 계속 안 되면 이메일로 알려 주세요.</p>
      <CopyList
        items={[{ label: "이메일", value: CONTACT_EMAIL }]}
        toastAbove={toastAbove}
      />
    </>
  );
}
