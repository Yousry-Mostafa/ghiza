import { PrismaClient, AdminPermission } from '@prisma/client';

export async function seedAdmin(prisma: PrismaClient) {
  await prisma.adminUser.upsert({
    where: { email: "admin@ghiza.com" },
    update: {},
    create: {
      clerkId: "REPLACE_AFTER_CLERK_SETUP",
      email: "admin@ghiza.com",
      nameAr: "مدير النظام",
      permissions: [AdminPermission.SUPER_ADMIN]
    }
  });
}
