import "server-only";
import { createAdminGate } from "@/backend/application/admin-gate";
import { createAdminService } from "@/backend/application/admin-service";
import { createParticipantService } from "@/backend/application/participant-service";
import { createRoomService } from "@/backend/application/room-service";
import { createVoteService } from "@/backend/application/vote-service";
import { systemClock as clock } from "@/backend/infrastructure/clock";
import { bcryptHasher as passwords } from "@/backend/infrastructure/password-hasher";
import { createSecrets } from "@/backend/infrastructure/secrets";
import { createAttemptRepository } from "@/backend/infrastructure/supabase/attempt-repository";
import { createSupabase } from "@/backend/infrastructure/supabase/client";
import { createParticipantRepository } from "@/backend/infrastructure/supabase/participant-repository";
import { createRoomRepository } from "@/backend/infrastructure/supabase/room-repository";
import { createVoteRepository } from "@/backend/infrastructure/supabase/vote-repository";
import { readEnv } from "./env";

/** 서비스에 실제 DB, 해시, 시계를 끼워 넣는다. */
function connectServices() {
  const { supabaseUrl, supabaseSecretKey } = readEnv();
  const db = createSupabase(supabaseUrl, supabaseSecretKey);
  const secrets = createSecrets(supabaseSecretKey);
  const rooms = createRoomRepository(db);
  const participants = createParticipantRepository(db);
  const votes = createVoteRepository(db);
  const attempts = createAttemptRepository(db);
  const gate = createAdminGate({ rooms, attempts, passwords, secrets, clock });

  return {
    rooms: createRoomService({ rooms, passwords, secrets, clock }),
    participants: createParticipantService({
      rooms,
      participants,
      secrets,
      clock,
    }),
    votes: createVoteService({ rooms, participants, votes, secrets, clock }),
    admin: createAdminService({ rooms, gate, clock }),
    pingDatabase: rooms.ping,
  };
}

let services: ReturnType<typeof connectServices> | undefined;

/** 처음 부를 때 한 번만 연결한다. 그래서 빌드할 때는 환경 변수가 없어도 된다. */
export function getServices() {
  services ??= connectServices();
  return services;
}
