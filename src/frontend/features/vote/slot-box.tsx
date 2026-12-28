import type { Part } from "@/backend/domain/slots";
import { SlotDots } from "@/frontend/ui/slot-dots";

const BOX_SHAPE: Record<Part, string> = {
  am: "h-10",
  pm: "h-10",
  day: "h-12",
};

export function SlotBox({
  part,
  colors,
  picked,
  unsaved,
}: {
  part: Part;
  colors: string[];
  picked: boolean;
  unsaved: boolean;
}) {
  return (
    <span
      className={`grid w-full place-items-center rounded-lg transition-colors ${BOX_SHAPE[part]} ${
        picked
          ? "bg-pick"
          : "group-active:bg-fill pointer-fine:group-hover:bg-fill"
      } ${
        unsaved
          ? `outline-2 -outline-offset-2 outline-main ${picked ? "" : "outline-dashed"}`
          : ""
      }`}
    >
      <SlotDots colors={colors} />
    </span>
  );
}
