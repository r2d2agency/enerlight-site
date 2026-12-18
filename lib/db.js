import { PrismaClient } from "@prisma/client";

// Evita abrir várias conexões durante o hot reload do desenvolvimento.
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
