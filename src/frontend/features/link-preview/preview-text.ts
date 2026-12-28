import type { Metadata } from "next";
import type { RoomPreview } from "@/backend/api/types";

export const SERVICE_NAME = "그때";
export const SERVICE_DESCRIPTION = "친구들과 모두 되는 날을 찾아요.";

export const PREVIEW_SIZE = { width: 1200, height: 630 };

/**
 * 미리보기 그림의 버전. 로고, 색, 문구, 배치를 고쳐서 그림이 달라지면 1 올린다.
 * 메신저는 같은 주소의 그림을 다시 받지 않아서, 주소가 바뀌어야 새 그림을 가져간다.
 */
const PREVIEW_VERSION = 1;

/** 서비스 기본 그림(app/opengraph-image/route.ts) */
export const DEFAULT_PREVIEW_IMAGE = {
  url: `/opengraph-image?v=${PREVIEW_VERSION}`,
  ...PREVIEW_SIZE,
  alt: SERVICE_NAME,
  type: "image/png",
};

export function describePreview({ ended }: RoomPreview) {
  return ended ? "투표가 끝났어요" : "되는 날을 골라 주세요";
}

/** 방 링크를 메신저에 붙여 넣었을 때 보이는 제목, 설명, 그림 */
export function buildRoomMetadata(room: RoomPreview): Metadata {
  const description = describePreview(room);
  return {
    title: room.name,
    description,
    openGraph: {
      title: room.name,
      description,
      siteName: SERVICE_NAME,
      type: "website",
      locale: "ko_KR",
      images: [
        {
          // 투표가 끝나면 그림의 문구가 바뀌므로 주소도 바꾼다.
          url: `/r/${room.code}/preview?v=${PREVIEW_VERSION}-${room.ended ? "ended" : "open"}`,
          ...PREVIEW_SIZE,
          alt: `${room.name}, ${description}`,
          type: "image/png",
        },
      ],
    },
  };
}
