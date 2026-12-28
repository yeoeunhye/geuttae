import type { Seat } from "@/frontend/lib/seat";
import { Dot } from "@/frontend/ui/dot";
import { ChevronRight } from "@/frontend/ui/icons";

export function ChooseSeat({
  saved,
  linked,
  onChoose,
}: {
  saved: Seat;
  linked: Seat;
  onChoose: (seat: Seat) => void;
}) {
  return (
    <section className="mt-6 border-t border-line pt-6">
      <h2 className="font-bold">어느 자리로 들어갈까요?</h2>
      <p className="mt-1 text-sub text-ink-soft">
        링크의 자리로 바꾸면 지금 자리로 돌아오기 어려워요.
      </p>
      <div className="mt-2 divide-y divide-line">
        {[
          { seat: saved, label: "지금 자리 그대로" },
          { seat: linked, label: "링크의 자리로 바꾸기" },
        ].map(({ seat, label }) => (
          <button
            key={seat.token}
            type="button"
            onClick={() => onChoose(seat)}
            className="press flex min-h-16 w-full items-center gap-3 py-2 text-left"
          >
            <Dot color={seat.me.color} />
            <span className="min-w-0 flex-1">
              <span className="block wrap-anywhere">{seat.me.nickname}</span>
              <span className="block text-sub text-ink-soft">{label}</span>
            </span>
            <ChevronRight className="size-5 text-ink-soft" />
          </button>
        ))}
      </div>
    </section>
  );
}
