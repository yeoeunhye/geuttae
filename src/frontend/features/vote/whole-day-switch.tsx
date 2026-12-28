/** 켜 두면 칸의 위아래 어디를 눌러도 오전과 오후가 함께 골라진다. */
export function WholeDaySwitch({
  on,
  onChange,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="press flex h-11 w-full items-center justify-between"
    >
      하루 종일로 고르기
      <span
        aria-hidden
        className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${
          on ? "bg-main" : "bg-edge"
        }`}
      >
        <span
          className={`size-5 rounded-full bg-white transition-transform ${on ? "translate-x-5" : ""}`}
        />
      </span>
    </button>
  );
}
