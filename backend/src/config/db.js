// backend/src/config/db.js
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export const connectDB = async () => {
  await prisma.$connect();
  console.log("✅ PostgreSQL Connected via Prisma");
};