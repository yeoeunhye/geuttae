import { drawPreview } from "@/frontend/features/link-preview/preview-image";

export {
  PREVIEW_SIZE as size,
  SERVICE_NAME as alt,
} from "@/frontend/features/link-preview/preview-text";
export const contentType = "image/png";

export default function Image() {
  return drawPreview(null);
}
