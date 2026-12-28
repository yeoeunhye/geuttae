// 여러 화면이 함께 쓰는 버튼과 입력 칸 모양

const button =
  "press flex h-13 w-full items-center justify-center rounded-2xl px-5 text-body font-semibold";

/** 한 화면에 하나만 두는 가장 중요한 버튼 */
export const primaryButton = `${button} bg-ink text-on-ink disabled:bg-fill disabled:text-ink-soft`;

export const secondaryButton = `${button} bg-fill text-ink disabled:text-ink-soft`;

export const dangerButton = `${button} bg-danger text-on-danger disabled:opacity-50`;

export const textField =
  "h-13 w-full min-w-0 appearance-none rounded-2xl border border-transparent bg-fill px-4 text-body placeholder:text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-0 aria-invalid:border-danger";
