import { PrismaClient } from '@prisma/client';
import { seedFoods } from './seeds/foods.seed.js';
import { seedSupplements } from './seeds/supplements.seed.js';
import { seedSplits } from './seeds/splits.seed.js';
import { seedAdmin } from './seeds/admin.seed.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  console.log('Seeding foods...');
  await seedFoods(prisma);
  
  console.log('Seeding supplements...');
  await seedSupplements(prisma);
  
  console.log('Seeding splits & exercises...');
  await seedSplits(prisma);
  
  console.log('Seeding admin user...');
  await seedAdmin(prisma);
  
  console.log('Seeding process finished.');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
