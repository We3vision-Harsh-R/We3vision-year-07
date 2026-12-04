-- Row Level Security for the tables that were created without it (Supabase shows them as "UNRESTRICTED").
-- The "public" schema is also served by the Supabase Data API: with RLS on and no policy, the anon / publishable key reads and writes nothing.
-- The website is not affected: Prisma connects as the owner of the tables, and the owner is not held back by RLS (as for the tables of the first migration).
ALTER TABLE "Media" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Project" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "BlogPost" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TeamMember" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CareerRole" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CareerQuestion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CareerApplication" ENABLE ROW LEVEL SECURITY;

-- Prisma's own history table (it is missing in the shadow database of `prisma migrate dev`, so it is checked first)
DO $$
BEGIN
  IF to_regclass('public."_prisma_migrations"') IS NOT NULL THEN
    ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;
