import type { ReactNode } from "react";
import { MAX_PEOPLE, MIN_PEOPLE } from "@/backend/domain/room-input";
import { Minus, Plus } from "@/frontend/ui/icons";

export function PeopleStepper({
  people,
  onChange,
}: {
  people: number;
  onChange: (people: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p id="people-label">
        인원 (나 포함)
      </p>
      <div className="-mr-3 flex items-center">
        <StepButton
          label="한 명 줄이기"
          disabled={people <= MIN_PEOPLE}
          onClick={() => onChange(people - 1)}
        >
          <Minus />
        </StepButton>
        <output
          aria-live="polite"
          className="w-8 text-center font-bold tabular-nums"
        >
          {people}
        </output>
        <StepButton
          label="한 명 늘리기"
          disabled={people >= MAX_PEOPLE}
          onClick={() => onChange(people + 1)}
        >
          <Plus />
        </StepButton>
      </div>
    </div>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="press grid size-11 place-items-center disabled:opacity-35"
    >
      {children}
    </button>
  );
}
