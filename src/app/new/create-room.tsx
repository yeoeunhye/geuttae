"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PARTICIPANT_COLORS } from "@/lib/colors";
import {
  MAX_PEOPLE,
  MAX_ROOM_NAME_LENGTH,
  MIN_PEOPLE,
  type RoomField,
} from "@/lib/room-input";
import { Dot } from "../dot";
import { ChevronLeft, Minus, Plus } from "../icons";
import { bottomBar, primaryButton, textField } from "../styles";
import { createRoomAction, type CreateRoomState } from "./actions";
import { RoomCreated } from "./room-created";

const fieldTitle = "text-body font-bold";

async function submit(
  _previous: CreateRoomState,
  formData: FormData,
): Promise<CreateRoomState> {
  try {
    return await createRoomAction(formData);
  } catch {
    // 인터넷이 끊긴 경우. 입력한 내용은 화면에 그대로 남는다.
    return { status: "failed" };
  }
}

/**
 * Next.js는 떠난 화면의 상태를 기억해 둔다. 링크로 새로 들어오면 key가 바뀌어
 * 이전 방의 비밀번호 화면이 아니라 빈 입력 화면부터 시작한다.
 */
export function CreateRoom() {
  const { bfcacheId } = useRouter();
  return <CreateRoomFlow key={bfcacheId} />;
}

function CreateRoomFlow() {
  const [state, action, pending] = useActionState(submit, { status: "idle" });
  const [people, setPeople] = useState(4);
  const formRef = useRef<HTMLFormElement>(null);

  // 잘못 적은 첫 번째 칸으로 바로 데려간다.
  useEffect(() => {
    if (state.status === "invalid")
      formRef.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
  }, [state]);

  if (state.status === "created")
    return (
      <RoomCreated
        name={state.name}
        code={state.code}
        adminPassword={state.adminPassword}
      />
    );

  const errors = state.status === "invalid" ? state.errors : {};
  const errorProps = (field: RoomField) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
  });

  return (
    <>
      <Link
        href="/"
        className="press -ml-2 inline-flex h-11 items-center gap-0.5 pr-3 self-start text-ink-soft"
      >
        <ChevronLeft />
        처음으로
      </Link>
      <h1 className="mt-2 text-large font-extrabold">방 만들기</h1>

      <form
        ref={formRef}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => action(formData));
        }}
        className="mt-7 flex flex-1 flex-col gap-10"
      >
        <div>
          <label htmlFor="name" className={fieldTitle}>
            방 이름
          </label>
          <input
            id="name"
            name="name"
            type="text"
            maxLength={MAX_ROOM_NAME_LENGTH}
            placeholder="새해 첫 모임"
            autoComplete="off"
            className={`${textField} mt-2.5`}
            {...errorProps("name")}
          />
          <FieldError field="name" message={errors.name} />
        </div>

        <div role="group" aria-labelledby="people-label">
          <input type="hidden" name="maxPeople" value={people} />
          <div className="flex items-center justify-between gap-3">
            <p id="people-label" className={fieldTitle}>
              나 포함 인원
            </p>
            <div className="-mr-2 flex items-center">
              <StepButton
                label="한 명 줄이기"
                disabled={people <= MIN_PEOPLE}
                onClick={() => setPeople(people - 1)}
              >
                <Minus />
              </StepButton>
              <output
                aria-live="polite"
                className="w-11 text-center text-title font-bold tabular-nums"
              >
                {people}
              </output>
              <StepButton
                label="한 명 늘리기"
                disabled={people >= MAX_PEOPLE}
                onClick={() => setPeople(people + 1)}
              >
                <Plus />
              </StepButton>
            </div>
          </div>
          <div aria-hidden className="mt-2 flex gap-2">
            {PARTICIPANT_COLORS.slice(0, people).map(({ key }) => (
              <Dot key={key} color={key} />
            ))}
          </div>
          <FieldError field="maxPeople" message={errors.maxPeople} />
        </div>

        <fieldset>
          <legend className={fieldTitle}>언제쯤 만날까요?</legend>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <DateField
              id="startDate"
              type="date"
              label="시작일"
              {...errorProps("startDate")}
            />
            <DateField
              id="endDate"
              type="date"
              label="종료일"
              {...errorProps("endDate")}
            />
          </div>
          <FieldError field="startDate" message={errors.startDate} />
          <FieldError field="endDate" message={errors.endDate} />
        </fieldset>

        <fieldset {...errorProps("unit")}>
          <legend className={fieldTitle}>투표 단위</legend>
          <Segments
            name="unit"
            options={[
              { value: "day", title: "하루" },
              { value: "half", title: "오전·오후" },
            ]}
          />
          <FieldError field="unit" message={errors.unit} />
        </fieldset>

        <fieldset {...errorProps("identity")}>
          <legend className={fieldTitle}>누가 투표했는지</legend>
          <Segments
            name="identity"
            options={[
              { value: "named", title: "닉네임 공개" },
              { value: "anonymous", title: "익명" },
            ]}
          />
          <FieldError field="identity" message={errors.identity} />
        </fieldset>

        <div role="group" aria-labelledby="deadline-title">
          <p id="deadline-title" className={fieldTitle}>
            투표 마감
          </p>
          <div className="mt-2.5">
            <DateField
              id="deadline"
              type="datetime-local"
              label="한국 시간"
              {...errorProps("deadline")}
            />
          </div>
          <FieldError field="deadline" message={errors.deadline} />
        </div>

        <div className={`${bottomBar} mt-auto`}>
          <p role="alert" className="mb-2 text-sub text-danger empty:hidden">
            {state.status === "failed" &&
              "방을 만들지 못했어요. 인터넷을 확인하고 다시 눌러 주세요."}
          </p>
          <button type="submit" disabled={pending} className={primaryButton}>
            {pending ? "만드는 중" : "방 만들기"}
          </button>
        </div>
      </form>
    </>
  );
}

function FieldError({ field, message }: { field: RoomField; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${field}-error`} className="mt-2.5 text-sub text-danger">
      {message}
    </p>
  );
}

/** 이름이 위, 날짜가 아래에 있는 칸 */
function DateField({
  id,
  type,
  label,
  ...errorProps
}: {
  id: "startDate" | "endDate" | "deadline";
  type: "date" | "datetime-local";
  label: string;
  "aria-invalid": boolean | undefined;
  "aria-describedby": string | undefined;
}) {
  const [empty, setEmpty] = useState(true);
  return (
    <div className="relative min-w-0">
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-2.5 left-3.5 z-1 text-note text-ink-soft"
      >
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        onChange={(event) => setEmpty(event.target.value === "")}
        onClick={(event) => {
          // 컴퓨터에서도 작은 달력 그림 대신 칸 어디를 눌러도 고르는 창이 열리게 한다.
          try {
            event.currentTarget.showPicker();
          } catch {
            // 지원하지 않는 브라우저는 원래 방식대로 고른다.
          }
        }}
        className={`${textField} peer h-17! px-3! pt-6! [&::-webkit-calendar-picker-indicator]:hidden ${
          empty ? "text-transparent focus:text-ink" : ""
        }`}
        {...errorProps}
      />
      {/* 아이폰은 비어 있는 날짜 칸에 아무것도 보여 주지 않는다. */}
      {empty && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-2.5 left-3.5 text-ink-soft peer-focus:hidden"
        >
          고르기
        </span>
      )}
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
      className="press group grid size-13 place-items-center text-deep disabled:opacity-35"
    >
      <span className="grid size-9 place-items-center rounded-full bg-tint">
        {children}
      </span>
    </button>
  );
}

/** 둘 중 하나를 고르는 막대. 처음에는 앞의 것이 골라져 있다. */
function Segments({
  name,
  options,
}: {
  name: string;
  options: { value: string; title: string }[];
}) {
  return (
    <div className="mt-2.5 grid grid-cols-2 rounded-[0.875rem] bg-fill p-1">
      {options.map(({ value, title }, index) => (
        <label
          key={value}
          className="press grid h-11.5 cursor-pointer place-items-center rounded-[0.625rem] font-medium text-ink-soft has-checked:bg-main has-checked:font-bold has-checked:text-on-main has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-main"
        >
          <input
            type="radio"
            name={name}
            value={value}
            defaultChecked={index === 0}
            className="sr-only"
          />
          {title}
        </label>
      ))}
    </div>
  );
}
