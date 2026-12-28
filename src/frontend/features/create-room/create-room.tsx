"use client";

import { useRouter } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  createRoomAction,
  type CreateRoomState,
} from "@/backend/api/room-actions";
import { formatDay } from "@/backend/domain/dates";
import { MAX_ROOM_NAME_LENGTH, type RoomField } from "@/backend/domain/room-input";
import { bottomBar, fieldLabel, primaryButton, textField } from "@/frontend/styles/class-names";
import { DownNotice } from "@/frontend/ui/down-notice";
import { MemoField } from "@/frontend/ui/memo-field";
import { DateField } from "./date-field";
import { PeopleStepper } from "./people-stepper";
import { RoomCreated } from "./room-created";
import { Segments } from "./segments";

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
  const [endDate, setEndDate] = useState("");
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
      <h1 className="text-title font-bold">방 만들기</h1>

      <form
        ref={formRef}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => action(formData));
        }}
        className="mt-6 flex flex-1 flex-col gap-8"
      >
        <div>
          <label htmlFor="name" className={fieldLabel}>
            방 이름
          </label>
          <input
            id="name"
            name="name"
            type="text"
            maxLength={MAX_ROOM_NAME_LENGTH}
            placeholder="방 이름을 입력하세요"
            autoComplete="off"
            className={textField}
            {...errorProps("name")}
          />
          <FieldError field="name" message={errors.name} />
        </div>

        <MemoField id="new-memo" label="메모 (선택)" message={errors.memo} />

        <div role="group" aria-labelledby="people-label">
          <input type="hidden" name="maxPeople" value={people} />
          <PeopleStepper people={people} onChange={setPeople} />
          <FieldError field="maxPeople" message={errors.maxPeople} />
        </div>

        <fieldset>
          <legend className="sr-only">날짜 범위</legend>
          <div className="grid grid-cols-2 gap-4">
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
              onPick={setEndDate}
              {...errorProps("endDate")}
            />
          </div>
          <FieldError field="startDate" message={errors.startDate} />
          <FieldError field="endDate" message={errors.endDate} />
        </fieldset>

        <fieldset {...errorProps("unit")}>
          <legend className={fieldLabel}>투표 단위</legend>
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
          <legend className={fieldLabel}>참여자 이름</legend>
          <Segments
            name="identity"
            options={[
              { value: "named", title: "닉네임 공개" },
              { value: "anonymous", title: "익명" },
            ]}
          />
          <FieldError field="identity" message={errors.identity} />
        </fieldset>

        <div>
          <DateField
            id="deadline"
            type="datetime-local"
            label="투표 마감 (한국 시간)"
            max={endDate ? `${endDate}T23:59` : undefined}
            {...errorProps("deadline")}
          />
          <FieldError field="deadline" message={errors.deadline} />
          {endDate && !errors.deadline && (
            <p className="mt-2 text-sub text-ink-soft">
              {formatDay(endDate)}까지 고를 수 있어요.
            </p>
          )}
        </div>

        <div className={`${bottomBar} mt-auto`}>
          <p role="alert" className="mb-2 text-sub text-danger empty:hidden">
            {state.status === "failed" &&
              "방을 만들지 못했어요. 인터넷을 확인하고 다시 눌러 주세요."}
          </p>
          {state.status === "down" && <DownNotice toastAbove="button" />}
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
    <p id={`${field}-error`} className="mt-2 text-sub text-danger">
      {message}
    </p>
  );
}
