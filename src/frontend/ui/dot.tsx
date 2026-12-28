import type { CSSProperties } from "react";
import { PARTICIPANT_COLORS } from "@/backend/domain/participant";
import { DOT_COLORS } from "@/frontend/styles/participant-colors";

export function Dot({
  color,
  size = "size-5",
  labelled = false,
}: {
  color: string;
  size?: string;
  /** 색 이름을 화면 낭독기로 읽어 준다. 닉네임이 옆에 없을 때 쓴다. */
  labelled?: boolean;
}) {
  const item = PARTICIPANT_COLORS.find(({ key }) => key === color);
  if (!item) return null;
  const { light, dark } = DOT_COLORS[item.key];
  const [edge, core = edge] = light;
  const [edgeDark, coreDark = edgeDark] = dark;
  return (
    <span
      role={labelled ? "img" : undefined}
      aria-label={labelled ? item.name : undefined}
      aria-hidden={labelled ? undefined : true}
      className={`dot ${size} block shrink-0 rounded-full`}
      style={
        {
          "--edge": edge,
          "--core": core,
          "--edge-dark": edgeDark,
          "--core-dark": coreDark,
        } as CSSProperties
      }
    />
  );
}
