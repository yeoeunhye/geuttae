// 여러 화면이 함께 쓰는 버튼과 입력 칸 모양

const button =
  "press flex h-13 w-full items-center justify-center rounded-xl px-4 font-bold";

/** 한 화면에 하나만 두는 가장 중요한 버튼 */
export const primaryButton = `${button} bg-main text-on-main disabled:bg-fill disabled:text-ink-soft/50`;

export const secondaryButton = `${button} bg-fill disabled:opacity-50`;

export const dangerButton = `${button} bg-danger text-on-danger disabled:opacity-50`;

/** 입력 칸 위의 이름 */
export const fieldLabel = "text-sub text-ink-soft";

/** 상자 없이 밑줄만 있는 입력 칸. 누르면 밑줄이 두꺼워진다. */
export const textField =
  "h-12 w-full min-w-0 appearance-none rounded-none border-b border-edge bg-transparent transition-shadow placeholder:text-hint focus:border-main focus:shadow-[0_1px_0_var(--main)] focus:outline-none aria-invalid:border-danger";

/** 화면 맨 아래에 붙어 있는 버튼 자리 */
export const bottomBar =
  "sticky bottom-0 z-10 -mx-5 bg-paper px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]";
