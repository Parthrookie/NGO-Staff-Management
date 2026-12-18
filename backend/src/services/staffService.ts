import prisma from "../config/database.js";

export const getStaff = async () => {
  return prisma.user.findMany({
    where: {
      role: "STAFF",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};