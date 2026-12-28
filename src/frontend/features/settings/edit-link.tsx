import { useCopy } from "@/frontend/hooks/use-copy";
import { buildEditLink } from "@/frontend/lib/room-links";

export function EditLink({ code, token }: { code: string; token: string }) {
  const [result, copy] = useCopy();
  const link = buildEditLink(code, token);

  return (
    <section>
      <button
        type="button"
        onClick={() => copy(link)}
        className="press flex min-h-11 w-full items-center text-left"
      >
        {result === "copied" ? "복사했어요" : "내 수정 링크 복사"}
      </button>
      <p className="text-sub text-ink-soft">
        다른 기기에서 이어서 투표할 때 열어요. 다른 사람한테 보내지 마세요.
      </p>
      <div role="status">
        {result === "copied" && (
          <span className="sr-only">내 수정 링크를 복사했어요</span>
        )}
        {result === "failed" && (
          <p className="mt-3 text-sub">
            복사하지 못했어요. 아래 링크를 길게 눌러 복사해 주세요.
            <span className="mt-2 block break-all select-all">
              {link}
            </span>
          </p>
        )}
      </div>
    </section>
  );
}
