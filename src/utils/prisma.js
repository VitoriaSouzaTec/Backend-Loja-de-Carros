
const { PrismaClient } = require('../../generated/prisma');

// Variável global para armazenar a instância do Prisma
let prisma;

// Verifica se estamos em um ambiente de produção (onde cada função é isolada)
if (process.env.NODE_ENV === 'production') {
  // Em produção, cria uma nova instância
  prisma = new PrismaClient();
} else {
  // Em desenvolvimento (local), usa o objeto global para manter uma única instância
  // Isso previne que o Hot-Reloading crie múltiplas conexões
  if (!global.prisma) {
    global.prisma = new PrismaClient({
      // Opcional: Adiciona logging para ver as queries no console em dev
      log: ['query', 'info', 'warn', 'error'], 
    });
  }
  prisma = global.prisma;
}

// O $connect é útil para garantir que a aplicação tente se conectar no início
// mas em Serverless, o Prisma faz isso sob demanda.
// prisma.$connect(); 

module.exports = prisma;
