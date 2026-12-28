import type { ComponentProps } from "react";
import { textField } from "@/frontend/styles/class-names";

/** 날짜 칸. 작은 달력 그림을 빼고, 칸 어디를 눌러도 고르는 창이 열리게 한다. */
export function DateInput({
  className = "",
  ...props
}: ComponentProps<"input"> & { type: "date" | "datetime-local" }) {
  return (
    <input
      {...props}
      onClick={(event) => {
        try {
          event.currentTarget.showPicker();
        } catch {
          // 지원하지 않는 브라우저는 원래 방식대로 고른다.
        }
      }}
      className={`${textField} [&::-webkit-calendar-picker-indicator]:hidden ${className}`}
    />
  );
}
