import { useState } from "react";
import { fieldLabel } from "@/frontend/styles/class-names";
import { DateInput } from "@/frontend/ui/date-input";

/** 이름이 위, 날짜가 아래에 있는 칸 */
export function DateField({
  id,
  type,
  label,
  max,
  onPick,
  ...errorProps
}: {
  id: "startDate" | "endDate" | "deadline";
  type: "date" | "datetime-local";
  label: string;
  max?: string;
  onPick?: (value: string) => void;
  "aria-invalid": boolean | undefined;
  "aria-describedby": string | undefined;
}) {
  const [empty, setEmpty] = useState(true);
  return (
    <div className="relative min-w-0">
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <DateInput
        id={id}
        name={id}
        type={type}
        max={max}
        onChange={(event) => {
          setEmpty(event.target.value === "");
          onPick?.(event.target.value);
        }}
        className={`peer ${empty ? "text-transparent focus:text-ink" : ""}`}
        {...errorProps}
      />
      {/* 아이폰은 비어 있는 날짜 칸에 아무것도 보여 주지 않는다. */}
      {empty && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-3 left-0 text-hint peer-focus:hidden"
        >
          고르기
        </span>
      )}
    </div>
  );
}
