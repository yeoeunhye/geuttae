import type { ColorKey } from "@/backend/domain/participant";

type DotColor = { light: string[]; dark: string[] };

/**
 * 참여자 색 점에 칠하는 값. 두 개면 바깥 색과 가운데 색이다. 색 목록과 순서는 domain/participant.ts에 있다.
 *
 * 메인 색인 안개 파랑과 헷갈리지 않게 파랑과 하늘은 쓰지 않는다. 앞의 5개는 한 가지 색,
 * 뒤의 5개는 가운데 색이 다른 두 겹이라, 색각 이상이 있어도 모양과 밝기로 구별된다.
 */
export const DOT_COLORS: Record<ColorKey, DotColor> = {
  purple: { light: ["#8e54ac"], dark: ["#dba3ff"] },
  orange: { light: ["#ce7700"], dark: ["#eb9942"] },
  green: { light: ["#5da07b"], dark: ["#9ee3bb"] },
  black: { light: ["#303236"], dark: ["#d7dce6", "#030508"] },
  red: { light: ["#b3383a"], dark: ["#d45664"] },
  pink: { light: ["#863668", "#eab2c7"], dark: ["#fe92cb", "#512636"] },
  mint: { light: ["#229891", "#b1ebdd"], dark: ["#7cdcd3", "#41635b"] },
  brown: { light: ["#522d1c", "#ab8a6e"], dark: ["#aa7b5b", "#4c290a"] },
  yellow: { light: ["#826d19", "#f1d06b"], dark: ["#fedd68", "#705b08"] },
  gray: { light: ["#4a4d52", "#eff1f4"], dark: ["#7b8086", "#e4e8ee"] },
};
