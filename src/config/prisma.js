

const { PrismaClient } = require('@prisma/client');

// Garante que apenas uma instância do Prisma Client seja criada
const prisma = new PrismaClient();

module.exports = prisma;