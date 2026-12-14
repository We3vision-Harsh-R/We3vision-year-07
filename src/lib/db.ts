import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/** False when DATABASE_URL is missing (fresh checkout, CI build): the site then renders its built-in demo content. */
export const hasDb = Boolean(process.env.DATABASE_URL);

const globalForDb = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  // Small pool: Hostinger + Supabase pooler have limited connections.
  // The database is far from the server, and opening a connection (TCP + TLS + login) costs 1 to 3 seconds. The pool closes a connection that is idle for
  // 10 s by default, so in the admin panel (a click, a pause, a click) almost every page paid for a new connection. Keep connections for 10 minutes, ask the
  // network to keep them alive, and wait longer than 10 s for a slow first connection before giving up.
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 600_000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10_000,
    connectionTimeoutMillis: 20_000,
  });
  return new PrismaClient({ adapter });
}

const cached = globalForDb.prisma;
// A client made before the last `prisma generate` lacks the newer tables (the dev server keeps it in memory): replace it.
export const db = cached && "contentSubmission" in cached ? cached : createClient();
globalForDb.prisma = db; // one client for the whole process (pages, server actions and the proxy share it)

// One tiny question every 4 minutes keeps at least one connection open (the database side also closes a connection that nobody uses for a while),
// so the first page after a quiet moment is as quick as the next one. unref(): it never keeps the process (or a build) alive.
const warm = globalThis as unknown as { __dbWarm?: boolean };
if (hasDb && !warm.__dbWarm && process.env.NEXT_PHASE !== "phase-production-build") {
  warm.__dbWarm = true;
  setInterval(() => void db.$queryRaw`SELECT 1`.catch(() => undefined), 240_000).unref();
}
