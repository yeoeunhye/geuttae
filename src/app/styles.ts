// 여러 화면이 함께 쓰는 버튼과 입력 칸 모양

const button =
  "press flex h-13.5 w-full items-center justify-center rounded-[0.875rem] px-5 text-body font-bold";

/** 한 화면에 하나만 두는 가장 중요한 버튼 */
export const primaryButton = `${button} bg-main text-on-main disabled:bg-fill disabled:text-ink-soft`;

export const secondaryButton = `${button} bg-tint text-deep disabled:opacity-50`;

export const dangerButton = `${button} bg-danger text-on-danger disabled:opacity-50`;

export const textField =
  "h-13.5 w-full min-w-0 appearance-none rounded-[0.875rem] border-[1.5px] border-transparent bg-fill px-4 text-body transition-colors placeholder:text-ink-soft focus:border-main focus:bg-paper focus:outline-none aria-invalid:border-danger";

/** 화면 맨 아래에 붙어 있는 버튼 자리 */
export const bottomBar =
  "sticky bottom-0 z-10 -mx-5 bg-paper px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]";
