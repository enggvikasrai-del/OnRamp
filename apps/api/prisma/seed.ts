import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashed = await bcrypt.hash('DellCompaq@123', 12);
  // Find or create workspace
  let workspace = await prisma.workspace.findFirst();
  if (!workspace) {
    workspace = await prisma.workspace.create({
      data: { name: "Admin's Workspace" }
    });
  }
  // Create admin user
  await prisma.user.upsert({
    where: { email: 'vikas.raiexp@gmail.com' },
    update: {},
    create: {
      email: 'vikas.raiexp@gmail.com',
      name: 'Vikas Rai',
      password: hashed,
      workspaceId: workspace.id,
      role: 'owner',
    },
  });
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
