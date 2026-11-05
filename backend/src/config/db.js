// backend/src/config/db.js
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log("✅ PostgreSQL Connected via Prisma");
  } catch (error) {
    console.error("⚠️ Database connection warning:", error.message || error);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};