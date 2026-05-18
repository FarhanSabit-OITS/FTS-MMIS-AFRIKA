import { PrismaClient, AdminLevel, UserStatus, MfaType, type User } from '@prisma/client';
import { hash } from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

type SeedUserData = {
  email: string;
  passwordPlain: string;
  phone: string;
  firstName: string;
  lastName: string;
  country?: string;
  employeeId?: string;
  role: string;
  marketUniqueCode?: string;
};

const ADMIN_LEVEL_BY_ROLE: Record<string, AdminLevel | undefined> = {
  SuperAdmin: AdminLevel.SUPER_ADMIN,
  MarketMaster: AdminLevel.MARKET_MASTER,
};

export async function seedUsers(prisma: PrismaClient, roleMap: Record<string, string>) {
  console.log('\n=======================================');
  console.log('Seeding Users...');
  console.log('=======================================');

  const jsonPath = path.join(__dirname, '../data/users.json');
  console.log(`Loading users data from ${jsonPath}...`);
  const rawData = fs.readFileSync(jsonPath, 'utf8');
  const usersData = JSON.parse(rawData) as SeedUserData[];

  let superAdminUser1: User | null = null;
  let superAdminRecordId: string | undefined;

  for (const userData of usersData) {
    const roleName = userData.role || 'Guest';
    const roleId = roleMap[roleName];

    if (!roleId) {
      throw new Error(`Role not found for seeded user ${userData.email}: ${roleName}`);
    }

    const pwHash = await hash(userData.passwordPlain, 10);
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {
        passwordHash: pwHash,
        phone: userData.phone,
        status: UserStatus.ACTIVE,
        emailVerified: true,
        mfaType: MfaType.NONE,
      },
      create: {
        email: userData.email,
        passwordHash: pwHash,
        phone: userData.phone,
        status: UserStatus.ACTIVE,
        emailVerified: true,
        mfaType: MfaType.NONE,
      },
    });

    await prisma.userProfile.upsert({
      where: { userId: user.id },
      update: {
        firstName: userData.firstName,
        lastName: userData.lastName,
        primaryPhone: userData.phone,
        primaryEmail: userData.email,
        country: userData.country || 'Uganda',
        verificationLevel: 'FULL',
      },
      create: {
        userId: user.id,
        firstName: userData.firstName,
        lastName: userData.lastName,
        primaryPhone: userData.phone,
        primaryEmail: userData.email,
        country: userData.country || 'Uganda',
        verificationLevel: 'FULL',
      },
    });

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: user.id,
          roleId,
        },
      },
      update: {
        isActive: true,
        expiresAt: null,
      },
      create: {
        userId: user.id,
        roleId,
      },
    });

    const adminLevel = ADMIN_LEVEL_BY_ROLE[roleName];
    if (adminLevel) {
      const admin = await prisma.admin.upsert({
        where: { userId: user.id },
        update: {
          adminLevel,
          employeeId: userData.employeeId,
          ...(roleName !== 'SuperAdmin' && superAdminRecordId
            ? { assignedByAdminId: superAdminRecordId }
            : {}),
        },
        create: {
          userId: user.id,
          adminLevel,
          employeeId: userData.employeeId,
          ...(roleName !== 'SuperAdmin' && superAdminRecordId
            ? { assignedByAdminId: superAdminRecordId }
            : {}),
        },
      });

      if (roleName === 'SuperAdmin') {
        await prisma.superAdmin.upsert({
          where: { adminId: admin.id },
          update: {},
          create: { adminId: admin.id },
        });

        if (!superAdminUser1) {
          superAdminUser1 = user;
          superAdminRecordId = admin.id;
        }
      }
    }

    console.log(`User: ${userData.email} [${roleName}]`);
  }

  if (!superAdminUser1) throw new Error('No super admin created');

  return { superAdminUser1 };
}
