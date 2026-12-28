import { Dot } from "./dot";

const MAX_DOTS = 4;

/** 달력 반 칸 안의 색 점. 세 개까지는 한 줄, 네 개부터는 두 줄로 모으고 나머지는 "+n"으로 센다. */
export function SlotDots({ colors }: { colors: string[] }) {
  const dots = colors
    .slice(0, MAX_DOTS)
    .map((color) => <Dot key={color} color={color} size="size-2.25" />);
  const hidden = colors.length - MAX_DOTS;

  return (
    <span className="flex items-center justify-center gap-0.75">
      {colors.length < MAX_DOTS ? (
        dots
      ) : (
        <span className="grid grid-cols-2 gap-0.75">{dots}</span>
      )}
      {hidden > 0 && (
        <span className="text-[0.75rem] leading-none font-bold tracking-tighter">
          +{hidden}
        </span>
      )}
    </span>
  );
}
