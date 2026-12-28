import "server-only";
import { isCronRequest } from "@/backend/bootstrap/cron-guard";
import { getServices } from "@/backend/bootstrap/services";
import { orDown } from "./down";

/** 하루 한 번 DB를 읽어서 Supabase가 쉬지 않게 한다. */
export async function respondToKeepAwake(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (!isCronRequest(request))
    return new Response(null, { status: 401, headers });

  const down = await orDown(() => getServices().pingDatabase());
  return new Response(null, { status: down ? 503 : 204, headers });
}
