const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🔌 Connecting to database...');
  await prisma.$connect();
  console.log('🔄 Truncating all tables in public schema...');
  await prisma.$executeRawUnsafe(`
    DO $$ DECLARE
        r RECORD;
    BEGIN
        FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations')
        LOOP
            EXECUTE 'TRUNCATE TABLE public.' || quote_ident(r.tablename) || ' CASCADE';
        END LOOP;
    END $$;
  `);
  console.log('✅ Database successfully truncated (excluding _prisma_migrations)!');
}

main()
  .catch((e) => {
    console.error('❌ Truncation Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
