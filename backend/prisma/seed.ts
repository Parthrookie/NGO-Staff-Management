import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";


const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin@12345", 12);
  const managerPassword = await bcrypt.hash("Manager@12345", 12);
  const staffPassword = await bcrypt.hash("Staff@12345", 12);

  // Create users
  const users = [
    {
      name: "NGO Administrator",
      email: "admin@ngo.org",
      password: adminPassword,
      role: "ADMIN",
    },
    {
      name: "NGO Manager",
      email: "manager@ngo.org",
      password: managerPassword,
      role: "MANAGER",
    },
    {
      name: "Sample Staff",
      email: "staff@ngo.org",
      password: staffPassword,
      role: "STAFF",
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }

  // Create shift templates
  const templates = [
    {
      name: "Morning Shift",
      startTime: "09:00",
      endTime: "17:00",
      breakMinutes: 60,
    },
    {
      name: "Afternoon Shift",
      startTime: "13:00",
      endTime: "21:00",
      breakMinutes: 60,
    },
  ];

  for (const template of templates) {
    const existing = await prisma.shiftTemplate.findFirst({
      where: { name: template.name },
    });

    if (!existing) {
      await prisma.shiftTemplate.create({
        data: template,
      });
    }
  }

  // Create default overtime rule if none exists
  const existingRule = await prisma.overtimeRule.findFirst({
    where: { isActive: true },
  });

  if (!existingRule) {
    await prisma.overtimeRule.create({
      data: {
        dailyThresholdMinutes: 480,
        weeklyThresholdMinutes: 2400,
        overtimeMultiplier: 1.5,
        isActive: true,
        version: 1,
      },
    });
  }

  console.log("Seed data created successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    throw error;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });