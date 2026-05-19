import {
  PrismaClient,
  StakeholderType,
  KycStatus,
  UserStatus,
  MfaType,
  ShopType,
} from "@prisma/client";
import { hash } from "bcryptjs";
import * as fs from "fs";
import * as path from "path";

// ─────────────────────────────────────────────
// GLOBAL PHONE REGISTRY (IMPORTANT)
// ─────────────────────────────────────────────

const usedPhones = new Set<string>();

// ─── types ────────────────────────────────────

type VendorRow = {
  id: number;
  name: string;
  nin: string | number | null;
  phone: string | number;
  category: string;
  fcNo: string;
  monthlyPay: number;
};

export type VendorRecord = { vendorId: string; row: VendorRow };
export type MemberRecord = { memberId: string; row: VendorRow };

// Combined record linking vendor and member to the same row
export type VendorMemberRecord = {
  vendorId: string;
  memberId: string;
  row: VendorRow;
};

// ─── helpers ──────────────────────────────────

function normalisePhone(raw: string | number | null, fallbackBase: string): string {
  let phone = "";

  if (raw) {
    phone = String(raw).replace(/\D/g, "");
  }

  if (!phone || phone.length < 9) {
    phone = fallbackBase.replace(/\D/g, "");
  }

  phone = `+${phone}`;

  // ensure uniqueness globally
  let finalPhone = phone;
  let counter = 1;

  while (usedPhones.has(finalPhone)) {
    finalPhone = `${phone}${counter}`;
    counter++;
  }

  usedPhones.add(finalPhone);
  return finalPhone;
}

function toEmailLocal(name: string, id: number): string {
  return (
    (name || "vendor")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, ".")
      .replace(/\.+/g, ".")
      .replace(/^\.+|\.+$/g, "")
      .slice(0, 30) + `.${id}`
  );
}

function splitName(name: string, id: number) {
  const parts = (name || "Vendor").trim().split(/\s+/);
  return {
    firstName: parts[0] ?? "Vendor",
    lastName: parts.slice(1).join(" ") || String(id),
  };
}

// ─── SHOP HELPER FUNCTIONS ─────────────────────

function toShopType(cat: string): ShopType {
  switch (cat) {
    case "Retail Shops":
      return ShopType.RETAIL;
    case "New Clothes":
      return ShopType.CLOTHING;
    case "Food Stuff":
    case "Vegetables":
    case "Fish":
    case "Cereal Produce":
    case "Butcher":
    case "Birds":
      return ShopType.FOOD;
    case "Saloon":
    case "Tailoring and Textile":
      return ShopType.SERVICE;
    default:
      return ShopType.OTHER;
  }
}

function toCategoryTag(cat: string): string {
  switch (cat) {
    case "Retail Shops":
      return "RETAIL";
    case "New Clothes":
      return "CLOTHING";
    case "Food Stuff":
    case "Vegetables":
    case "Fish":
    case "Cereal Produce":
    case "Butcher":
    case "Birds":
      return "FOOD";
    case "Saloon":
    case "Tailoring and Textile":
      return "SERVICE";
    default:
      return "GENERAL";
  }
}

function toShopName(name: string): string {
  const cleaned = (name || "Vendor").trim();
  return `${cleaned}'s shop`;
}

// ─── VENDOR SEEDER ───────────────────────────

async function seedVendorRows(
  prisma: PrismaClient,
  rows: VendorRow[],
  DEV_PASSWORD: string,
  marketId: string,
): Promise<VendorRecord[]> {

  console.log("🛒 Vendors...");
  const vendorRole = await prisma.role.findUnique({
    where: { name: "Vendor" },
  });

  if (!vendorRole) {
    throw new Error('Missing "Vendor" role. Seed roles before vendors.');
  }

  const vendorRecords: VendorRecord[] = [];

  for (const row of rows) {
    const email = `vendor.${toEmailLocal(row.name, row.id)}@kabalemarket.ug`;
    const phone = normalisePhone(row.phone, `256701000${row.id}`);
    const { firstName, lastName } = splitName(row.name, row.id);

    try {
      const u = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          email,
          passwordHash: DEV_PASSWORD,
          phone,
          emailVerified: true,
          status: UserStatus.ACTIVE,
          mfaType: MfaType.NONE,
          profile: {
            create: {
              firstName,
              lastName,
              primaryPhone: phone,
              primaryEmail: email,
              occupation: row.category,
            },
          },
          stakeholder: {
            create: {
              stakeholderType: StakeholderType.VENDOR,
              kycStatus: KycStatus.VERIFIED,
              kycVerifiedAt: new Date(),
              vendor: {
                create: {
                  vendorCode: `VND-KBL-${String(row.id).padStart(4, "0")}`,
                  businessName: row.name.slice(0, 200),
                  businessType: row.category,
                  primaryMarketId: marketId,
                  vatRegistered: false,
                },
              },
            },
          },
        },
        include: {
          stakeholder: {
            include: {
              vendor: true,
            },
          },
        },
      });

      await prisma.userRole.upsert({
        where: {
          userId_roleId: {
            userId: u.id,
            roleId: vendorRole.id,
          },
        },
        update: {
          isActive: true,
          expiresAt: null,
        },
        create: {
          userId: u.id,
          roleId: vendorRole.id,
        },
      });

      const vn = u.stakeholder?.vendor;
      if (!vn) {
        throw new Error("Vendor not created in nested query");
      }

      vendorRecords.push({ vendorId: vn.id, row });

    } catch (e) {
      console.warn(`⚠️ Vendor ${row.id}: ${(e as Error).message}`);
    }
  }

  return vendorRecords;
}

// ─── MEMBER SEEDER  ────────

async function seedMembers(
  prisma: PrismaClient,
  rows: VendorRow[],
  DEV_PASSWORD: string,
): Promise<MemberRecord[]> {

  console.log("🏢 Members...");

  const memberRecords: MemberRecord[] = [];

  for (const row of rows) {
    const email = `${toEmailLocal(row.name, row.id)}@kabalemarket.ug`;
    const phone = normalisePhone(row.phone, `256700000${row.id}`);
    const { firstName, lastName } = splitName(row.name, row.id);

    try {
      const u = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          email,
          passwordHash: DEV_PASSWORD,
          phone,
          emailVerified: true,
          status: UserStatus.ACTIVE,
          mfaType: MfaType.NONE,
          profile: {
            create: {
              firstName,
              lastName,
              primaryPhone: phone,
              primaryEmail: email,
            },
          },
          stakeholder: {
            create: {
              stakeholderType: StakeholderType.MEMBER,
              kycStatus: KycStatus.VERIFIED,
              kycVerifiedAt: new Date(),
              member: {
                create: {
                  membershipNumber: `MEM-KBL-${String(row.id).padStart(4, "0")}`,
                  membershipType: "REGULAR",
                  businessName: row.name.slice(0, 200),
                  businessType: row.category,
                  registrationNumber: `REG-KBL-${String(row.id).padStart(6, "0")}`,
                },
              },
            },
          },
        },
        include: {
          stakeholder: {
            include: {
              member: true,
            },
          },
        },
      });

      const mb = u.stakeholder?.member;
      if (!mb) {
        throw new Error("Member not created in nested query");
      }

      memberRecords.push({
        memberId: mb.id,
        row,
      });

    } catch (e) {
      console.warn(`⚠️ Member ${row.id}: ${(e as Error).message}`);
    }
  }

  return memberRecords;
}

// ─── PUBLIC ENTRY ────────────────────────────

export async function seedKabaleVendors(
  prisma: PrismaClient,
  marketId: string,
  marketMasterRecordId: string,
  marketMasterUserId: string,
  levelMap: Record<string, string>,
  sectionMap: Record<string, string>,
): Promise<{
  memberRecords: MemberRecord[];
  vendorRecords: VendorRecord[];
  vendorMemberRecords: VendorMemberRecord[];
}> {

  console.log("\n🌱 Seeding Kabale Vendors & Shops...");

  const DEV_PASSWORD = await hash("Password@123", 10);

  const jsonPath = path.join(__dirname, "../data/kabale_vendors.json");
  let rows: VendorRow[] = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  rows = rows.slice(0, 50);

  const memberRecords = await seedMembers(prisma, rows, DEV_PASSWORD);
  const vendorRecords = await seedVendorRows(prisma, rows, DEV_PASSWORD, marketId);

  // Create combined mapping of vendors and members by row id
  const vendorMemberRecords: VendorMemberRecord[] = [];
  const vendorMap = new Map(vendorRecords.map(v => [v.row.id, v.vendorId]));
  const memberMap = new Map(memberRecords.map(m => [m.row.id, m.memberId]));

  for (const row of rows) {
    const vendorId = vendorMap.get(row.id);
    const memberId = memberMap.get(row.id);
    
    if (vendorId && memberId) {
      vendorMemberRecords.push({ vendorId, memberId, row });
    }
  }

  console.log(`✅ Members: ${memberRecords.length}, Vendors: ${vendorRecords.length}, Combined: ${vendorMemberRecords.length}`);

  // ─── SHOP CREATION (inline) ─────────────────────

  console.log("\n🌱 Seeding Kabale Shops...");
  console.log(`📦 Input members: ${memberRecords.length}`);

  // Create a map from memberId to vendorId for linking
  const memberToVendorMap = new Map<string, string>();
  for (const record of vendorMemberRecords) {
    memberToVendorMap.set(record.memberId, record.vendorId);
  }

  const levelId = levelMap["MAIN"];

  if (!levelId) {
    throw new Error('❌ Missing levelMap["MAIN"] — infrastructure not seeded properly');
  }

  let shopsCreated = 0;
  let shopsSkipped = 0;
  const shopErrorLog: { id: number; error: string }[] = [];

  for (const record of memberRecords) {
    const { row, memberId } = record;

    const tag = toCategoryTag(row.category);
    const sectionId = sectionMap[tag] ?? sectionMap["GENERAL"];

    if (!sectionId) {
      shopErrorLog.push({ id: row.id, error: `No section for tag ${tag}` });
      shopsSkipped++;
      continue;
    }

    const vendorId = memberToVendorMap.get(memberId);
    if (!vendorId) {
      shopErrorLog.push({ id: row.id, error: "Missing vendor linkage" });
      shopsSkipped++;
      continue;
    }

    const uniqueCode = `MKT-KBL-001-${String(row.id).padStart(5, "0")}`;

    try {
      await prisma.shop.upsert({
        where: { uniqueCode },
        update: {},
        create: {
          marketId,
          levelId,
          sectionId,
          memberId,
          vendorId, // Always linked to vendor (validated above)

          uniqueCode,
          shopNumber: `SHOP-${row.id}`,
          shopName: toShopName(row.name).slice(0, 200),

          shopType: toShopType(row.category),
          categoryTags: [tag],

          monthlyRent: row.monthlyPay,
          securityDeposit: row.monthlyPay * 2,

          contractStartDate: new Date("2024-01-01"),
          contractEndDate: new Date("2025-12-31"),

          marketMasterId: marketMasterRecordId,
          createdById: marketMasterUserId,
        },
      });

      shopsCreated++;
    } catch (e) {
      shopErrorLog.push({ id: row.id, error: (e as Error).message });
      shopsSkipped++;
    }

    if (shopsCreated > 0 && shopsCreated % 50 === 0) {
      console.log(`... processed ${shopsCreated} shops`);
    }
  }

  console.log("\n==================================");
  console.log(`✅ Shops Seeding Complete`);
  console.log(`✔ Created: ${shopsCreated}`);
  console.log(`⚠️ Skipped: ${shopsSkipped}`);
  if (shopErrorLog.length > 0 && shopErrorLog.length <= 10) {
    console.log("Errors:");
    shopErrorLog.forEach(err => console.log(`  - Row ${err.id}: ${err.error}`));
  } else if (shopErrorLog.length > 10) {
    console.log(`See ${shopErrorLog.length} errors in detailed logs`);
  }
  console.log("==================================\n");

  return { memberRecords, vendorRecords, vendorMemberRecords };
}
