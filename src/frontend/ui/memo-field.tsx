import { useState } from "react";
import { MAX_MEMO_LENGTH } from "@/backend/domain/room-input";
import { fieldLabel, textField } from "@/frontend/styles/class-names";

/** 방 만들기와 관리자의 메모 고치기가 함께 쓰는 칸 */
export function MemoField({
  id,
  label,
  defaultValue = "",
  autoFocus = false,
  message,
  onChange,
}: {
  id: string;
  label: string;
  defaultValue?: string;
  autoFocus?: boolean;
  message?: string;
  onChange?: (memo: string) => void;
}) {
  const [length, setLength] = useState(defaultValue.length);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className={fieldLabel}>
          {label}
        </label>
        {length > 0 && (
          <span className="text-sub text-ink-soft tabular-nums">
            {length}/{MAX_MEMO_LENGTH}
          </span>
        )}
      </div>
      <textarea
        id={id}
        name="memo"
        rows={2}
        maxLength={MAX_MEMO_LENGTH}
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        placeholder="예: 시간은 나중에 정해요"
        onChange={(event) => {
          setLength(event.target.value.length);
          onChange?.(event.target.value);
        }}
        aria-invalid={message ? true : undefined}
        aria-describedby={message ? `${id}-error` : undefined}
        className={`${textField} block h-auto! max-h-60 min-h-20 resize-none py-3 field-sizing-content`}
      />
      {message && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sub text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
