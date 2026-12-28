import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { RoomPreview } from "@/backend/api/types";
import { describePreview, PREVIEW_SIZE, SERVICE_NAME } from "./preview-text";

// styles/tokens.css의 밝은 화면 색. 그림 안에서는 CSS 변수를 쓸 수 없다.
const PICK = "#dce8f5";
const MAIN = "#4c6f9f";
const INK = "#1d2530";
const INK_SOFT = "#55606f";

const PADDING = 88;
/** Pretendard의 한글 한 글자는 글자 크기의 약 0.87배 너비다. */
const HANGUL_WIDTH = 0.87;

const pretendard = readFile(
  join(
    process.cwd(),
    "node_modules/pretendard/dist/public/static/Pretendard-Bold.otf",
  ),
);

/** 링크 미리보기 그림. 방이 없으면 서비스 기본 그림이다. */
export async function drawPreview(room: RoomPreview | null) {
  const name = room && keepDrawable(room.name);
  const title = name || "친구들과 되는 날 찾기";
  const { fontSize, wordBreak } = fitTitle(title);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: PADDING,
          background: PICK,
          color: INK,
          fontFamily: "Pretendard",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 48 }}>
          <svg width="72" height="72" viewBox="0 0 32 32" style={{ marginRight: 20 }}>
            <rect width="32" height="32" rx="7" fill={MAIN} />
            <path
              d="M9 9h13v7M6.5 22.5h19"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {SERVICE_NAME}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "block",
              fontSize,
              lineHeight: 1.25,
              letterSpacing: "-0.03em",
              wordBreak,
              textWrap: "balance",
              lineClamp: 3,
            }}
          >
            {title}
          </div>
          {room && (
            <div style={{ marginTop: 28, fontSize: 48, color: INK_SOFT }}>
              {describePreview(room)}
            </div>
          )}
        </div>
      </div>
    ),
    {
      ...PREVIEW_SIZE,
      fonts: [{ name: "Pretendard", data: await pretendard, weight: 700 }],
      // 삭제한 방의 이름이 오래 남지 않게 짧게만 기억하게 한다.
      headers: { "Cache-Control": "public, max-age=300" },
    },
  );
}

/**
 * Pretendard로 그릴 수 있는 글자만 남긴다. 이모지처럼 글꼴에 없는 글자가 있으면
 * 그림 도구가 그 글자를 다른 회사 서버에 보내서 받아 오기 때문이다.
 */
function keepDrawable(text: string) {
  return text
    .normalize("NFC")
    .replace(
      /[^\u0020-\u007e\u00a1-\u00ff\u2010-\u2027\u3041-\u3094\u30a1-\u30fe\u3131-\u3163\uac00-\ud7a3]/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();
}

/** 짧은 이름은 크게, 긴 이름은 세 줄 안에 들어가게 작게 쓴다. */
function fitTitle(title: string) {
  const width = (text: string) =>
    [...text].reduce((sum, char) => sum + (char < "\u0100" ? 0.6 : 1), 0);
  const total = width(title);
  const fontSize = total <= 9 ? 120 : total <= 18 ? 96 : 80;

  // 띄어쓰기에서 줄을 바꾸되, 한 줄보다 긴 낱말은 중간에서 나눈다.
  const perLine =
    (PREVIEW_SIZE.width - PADDING * 2) / (fontSize * HANGUL_WIDTH);
  const longestWord = Math.max(...title.split(" ").map(width));
  return {
    fontSize,
    wordBreak:
      longestWord <= perLine ? ("keep-all" as const) : ("break-all" as const),
  };
}
