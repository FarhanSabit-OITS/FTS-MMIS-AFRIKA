import { PrismaClient, AdminLevel, MarketType } from "@prisma/client";

const SECTION_DEFS = [
  { code: "SEC-RETAIL", name: "Retail & General Shops", type: "RETAIL" },
  { code: "SEC-FOOD", name: "Food, Produce & Vegetables", type: "FOOD" },
  { code: "SEC-CLOTHES", name: "Clothing & Textiles", type: "CLOTHING" },
  { code: "SEC-SERVICE", name: "Services (Saloon, Tailoring)", type: "SERVICE" },
  { code: "SEC-GENERAL", name: "General Merchandise", type: "GENERAL" },
];

/**
 * Seeds Kabale Central Market infrastructure:
 *  - market master user + Admin + MarketMaster rows
 *  - the market itself
 *  - 1 market level  (levelMap key: "MAIN")
 *  - 5 sections      (sectionMap key: type tag e.g. "FOOD", "RETAIL" …)
 *
 * Returns levelMap and sectionMap for use by downstream seeders.
 */
export async function seedKabaleInfrastructure(
  prisma: PrismaClient,
  superAdminId: string,
  cityIdKBL: string,
) {
  console.log("\n=======================================");
  console.log("🌱 Seeding Kabale Infrastructure...");
  console.log("=======================================");

  const superAdminRecord = await prisma.admin.findFirstOrThrow({
    where: { userId: superAdminId },
  });

  // ── Market master ──────────────────────────────────────────────────────────
  const marketMasterUser = await prisma.user.findUniqueOrThrow({
    where: { email: "marketmaster.kabale@marketms.com" },
  });

  // ── Market ─────────────────────────────────────────────────────────────────
  const market = await prisma.market.upsert({
    where: { uniqueCode: "MKT-KBL-001" },
    update: {},
    create: {
      cityId: cityIdKBL,
      name: "Kabale Central Market",
      uniqueCode: "MKT-KBL-001",
      displayName: "Kabale Central Market",
      address: "Market Road, Kabale Municipality",
      marketType: MarketType.PERMANENT,
      categories: ["FOOD", "CLOTHING", "RETAIL", "SERVICE", "GENERAL"],
      totalLevels: 1,
      openingTime: "07:00",
      closingTime: "19:00",
      contactPhone: "+256708000099",
      createdByAdminId: superAdminRecord.id,
    },
  });

  const marketMasterAdminRecord = await prisma.admin.upsert({
    where: { userId: marketMasterUser.id },
    update: {
      adminLevel: AdminLevel.MARKET_MASTER,
      employeeId: "EMP-KBL-0002",
      assignedByAdminId: superAdminRecord.id,
    },
    create: {
      userId: marketMasterUser.id,
      adminLevel: AdminLevel.MARKET_MASTER,
      employeeId: "EMP-KBL-0002",
      assignedByAdminId: superAdminRecord.id,
    },
  });

  const marketMasterRecord = await prisma.marketMaster.upsert({
    where: { adminId: marketMasterAdminRecord.id },
    update: {
      marketId: market.id,
    },
    create: {
      adminId: marketMasterAdminRecord.id,
      marketId: market.id,
    },
  });

  // ── Level — keyed "MAIN" so downstream seeders have a stable lookup key ───
  const mainLevel = await prisma.marketLevel.upsert({
    where: { uniqueCode: "MKT-KBL-001-LVL-1" },
    update: {},
    create: {
      marketId: market.id,
      levelNumber: 1,
      uniqueCode: "MKT-KBL-001-LVL-1",
      name: "Main Level",
      createdById: superAdminId,
    },
  });

  const levelMap: Record<string, string> = { MAIN: mainLevel.id };

  // ── Sections ───────────────────────────────────────────────────────────────
  const sectionMap: Record<string, string> = {};

  for (const sd of SECTION_DEFS) {
    const secCode = `MKT-KBL-001-${sd.code}`;
    const sec = await prisma.marketSection.upsert({
      where: { uniqueCode: secCode },
      update: {},
      create: {
        marketId: market.id,
        uniqueCode: secCode,
        name: sd.name,
        sectionType: sd.type,
        categoryTags: [sd.type],
        createdById: superAdminId,
      },
    });
    sectionMap[sd.type] = sec.id;
    console.log(`  ✅ Section: ${sd.name}`);
  }

  console.log("✅ Kabale Infrastructure created (1 level, 5 sections)");

  return {
    market,
    marketMasterRecord,
    marketMasterUser,
    levelMap,
    sectionMap,
  };
}
