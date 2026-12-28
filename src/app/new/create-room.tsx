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
import { Check, ChevronLeft, Minus, Plus } from "../icons";
import { primaryButton, textField } from "../styles";
import { createRoomAction, type CreateRoomState } from "./actions";
import { RoomCreated } from "./room-created";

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
        className="press -ml-2 inline-flex h-11 items-center gap-0.5 pr-3 text-ink-soft"
      >
        <ChevronLeft />
        처음으로
      </Link>
      <h1 className="mt-2 text-large font-bold">방 만들기</h1>

      <form
        ref={formRef}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => action(formData));
        }}
        className="mt-7 flex flex-col gap-10"
      >
        <div>
          <label htmlFor="name" className="font-semibold">
            방 이름
          </label>
          <input
            id="name"
            name="name"
            type="text"
            maxLength={MAX_ROOM_NAME_LENGTH}
            placeholder="예: 새해 첫 모임"
            autoComplete="off"
            className={`${textField} mt-2.5`}
            {...errorProps("name")}
          />
          <FieldError field="name" message={errors.name} />
        </div>

        <div role="group" aria-labelledby="people-label">
          <input type="hidden" name="maxPeople" value={people} />
          <div className="flex items-center justify-between gap-3">
            <p id="people-label" className="font-semibold">
              몇 명이 모이나요?
            </p>
            <div className="flex items-center rounded-2xl bg-fill">
              <StepButton
                label="한 명 줄이기"
                disabled={people <= MIN_PEOPLE}
                onClick={() => setPeople(people - 1)}
              >
                <Minus />
              </StepButton>
              <output
                aria-live="polite"
                className="w-12 text-center font-semibold tabular-nums"
              >
                {people}명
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
          <div aria-hidden className="mt-3 flex gap-2">
            {PARTICIPANT_COLORS.slice(0, people).map(({ key }) => (
              <Dot key={key} color={key} />
            ))}
          </div>
          <p className="mt-2.5 text-sub text-ink-soft">
            나까지 세어 주세요. 한 명이 색 하나씩 가져요.
          </p>
          <FieldError field="maxPeople" message={errors.maxPeople} />
        </div>

        <fieldset>
          <legend className="font-semibold">언제쯤 만날까요?</legend>
          <div className="mt-2.5 divide-y divide-line border-y border-line">
            <DateRow
              id="startDate"
              type="date"
              label="시작일"
              {...errorProps("startDate")}
            />
            <DateRow
              id="endDate"
              type="date"
              label="종료일"
              {...errorProps("endDate")}
            />
          </div>
          <FieldError field="startDate" message={errors.startDate} />
          <FieldError field="endDate" message={errors.endDate} />
          <p className="mt-2.5 text-sub text-ink-soft">
            친구들이 이 기간 안에서 되는 날을 골라요.
          </p>
        </fieldset>

        <fieldset {...errorProps("unit")}>
          <legend className="font-semibold">어떻게 고를까요?</legend>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <Choice
              name="unit"
              value="day"
              title="하루 통째"
              description="날짜만 골라요"
              defaultChecked
            />
            <Choice
              name="unit"
              value="half"
              title="오전·오후"
              description="반나절씩 골라요"
            />
          </div>
          <FieldError field="unit" message={errors.unit} />
        </fieldset>

        <fieldset {...errorProps("identity")}>
          <legend className="font-semibold">누가 골랐는지 보여 줄까요?</legend>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <Choice
              name="identity"
              value="named"
              title="닉네임 공개"
              description="색 점과 닉네임"
              defaultChecked
            />
            <Choice
              name="identity"
              value="anonymous"
              title="익명"
              description="색 점만 보여요"
            />
          </div>
          <FieldError field="identity" message={errors.identity} />
        </fieldset>

        <div role="group" aria-labelledby="deadline-title">
          <p id="deadline-title" className="font-semibold">
            언제까지 고를까요?
          </p>
          <div className="mt-2.5 border-y border-line">
            <DateRow
              id="deadline"
              type="datetime-local"
              label="마감"
              {...errorProps("deadline")}
            />
          </div>
          <FieldError field="deadline" message={errors.deadline} />
          <p className="mt-2.5 text-sub text-ink-soft">
            한국 시간이에요. 마감이 지나면 결과만 볼 수 있어요.
          </p>
        </div>

        <div>
          <button type="submit" disabled={pending} className={primaryButton}>
            {pending ? "만드는 중" : "방 만들기"}
          </button>
          <p role="alert" className="mt-3 text-sub text-danger empty:hidden">
            {state.status === "failed" &&
              "방을 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요."}
          </p>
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

/** 왼쪽에 이름, 오른쪽에 날짜가 있는 줄 */
function DateRow({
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
    <div className="flex min-h-15 items-center justify-between gap-3">
      <label htmlFor={id} className="shrink-0">
        {label}
      </label>
      <div className="relative min-w-0">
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
          className={`peer h-11 w-full min-w-32 appearance-none rounded-xl border border-transparent bg-fill px-3 text-right aria-invalid:border-danger [&::-webkit-calendar-picker-indicator]:hidden ${
            empty ? "text-transparent focus:text-ink" : ""
          }`}
          {...errorProps}
        />
        {/* 아이폰은 비어 있는 날짜 칸에 아무것도 보여 주지 않는다. */}
        {empty && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 grid place-items-center text-ink-soft peer-focus:hidden"
          >
            고르기
          </span>
        )}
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
      className="press grid size-12 place-items-center rounded-2xl disabled:opacity-25"
    >
      {children}
    </button>
  );
}

function Choice({
  name,
  value,
  title,
  description,
  defaultChecked,
}: {
  name: string;
  value: string;
  title: string;
  description: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="press group relative flex cursor-pointer flex-col rounded-2xl bg-fill p-4 ring-ink ring-inset has-checked:bg-paper has-checked:ring-2 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="sr-only"
      />
      <span className="font-semibold">{title}</span>
      <span className="text-note text-ink-soft">{description}</span>
      <Check className="absolute top-4 right-3 hidden size-5 group-has-checked:block" />
    </label>
  );
}
