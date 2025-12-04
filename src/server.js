

import Fastify from 'fastify';
import cors from '@fastify/cors';
import { db } from './db/index.js';
import { rocks, papers, scissors, matches, ranks } from './db/schema.js';
import { eq, sql, count } from 'drizzle-orm';

const fastify = Fastify({ logger: true });

// Habilita CORS
await fastify.register(cors);

// ============================================
// ROTAS DE CONFIGURAÇÃO DOS OBJETOS
// ============================================

// GET: Buscar todos os rocks
fastify.get('/rocks', async (request, reply) => {
  const allRocks = await db.select().from(rocks);
  return allRocks;
});

// POST: Criar ou atualizar rock
fastify.put('/rocks', async (request, reply) => {
  const { rockId, txtImg } = request.body;
  
  if (rockId) {
    // Atualiza existente
    await db.update(rocks).set({ txtImg }).where(eq(rocks.id, rockId));
    return { success: true, message: 'Rock atualizado' };
  } else {
    // Cria novo
    const result = await db.insert(rocks).values({ txtImg }).returning();
    return result[0];
  }
});

// GET: Buscar todos os papers
fastify.get('/papers', async (request, reply) => {
  const allPapers = await db.select().from(papers);
  return allPapers;
});

// PUT: Criar ou atualizar paper
fastify.put('/papers', async (request, reply) => {
  const { paperId, txtImg } = request.body;
  
  if (paperId) {
    await db.update(papers).set({ txtImg }).where(eq(papers.id, paperId));
    return { success: true, message: 'Paper atualizado' };
  } else {
    const result = await db.insert(papers).values({ txtImg }).returning();
    return result[0];
  }
});

// GET: Buscar todos os scissors
fastify.get('/scissors', async (request, reply) => {
  const allScissors = await db.select().from(scissors);
  return allScissors;
});

// PUT: Criar ou atualizar scissors
fastify.put('/scissors', async (request, reply) => {
  const { scissorsId, txtImg } = request.body;
  
  if (scissorsId) {
    await db.update(scissors).set({ txtImg }).where(eq(scissors.id, scissorsId));
    return { success: true, message: 'Scissors atualizado' };
  } else {
    const result = await db.insert(scissors).values({ txtImg }).returning();
    return result[0];
  }
});

// ============================================
// ROTAS DE PARTIDAS (MATCHES)
// ============================================

// POST: Criar nova partida
fastify.post('/matches', async (request, reply) => {
  const { size, winnerId, winnerType } = request.body;
  
  // Validação: múltiplo de 3 e não maior que 60
  if (size % 3 !== 0 || size > 60) {
    return reply.code(400).send({ 
      error: 'Size deve ser múltiplo de 3 e não maior que 60' 
    });
  }
  
  const result = await db.insert(matches).values({ 
    size,
    // winnerId: -1
    winnerId,
    winnerType,
  }).returning();
  
  return result[0];

  id
    size
    winnerId
    winnerType
    createdAt
});

// GET: Buscar todas as partidas
fastify.get('/matches', async (request, reply) => {
  const allMatches = await db.select().from(matches);
  return allMatches;
});

// GET: Buscar partida específica
fastify.get('/matches/:id', async (request, reply) => {
  const { id } = request.params;
  const match = await db.select().from(matches).where(eq(matches.id, id));
  
  if (match.length === 0) {
    return reply.code(404).send({ error: 'Partida não encontrada' });
  }
  
  return match[0];
});

// PUT: Atualizar vencedor da partida
fastify.put('/matches/:id', async (request, reply) => {
  const { id } = request.params;
  const { winnerId, winnerType } = request.body;
  
  await db.update(matches)
    .set({ winnerId, winnerType })
    .where(eq(matches.id, id));
  
  return { success: true, message: 'Vencedor atualizado' };
});

// ============================================
// ROTAS DE RANKING
// ============================================

// POST: Criar registro de rank
fastify.post('/ranks', async (request, reply) => {
  const { matchId, firstId, firstType, secondId, secondType, thirdId, thirdType } = request.body;
  
  const result = await db.insert(ranks).values({
    matchId,
    firstId,
    firstType,
    secondId,
    secondType,
    thirdId,
    thirdType
  }).returning();
  
  return result[0];
});

// GET: Estatísticas gerais (retorna JSON)
fastify.get('/ranks/stats', async (request, reply) => {
  // Total de partidas
  const totalMatches = await db.select({ count: count() }).from(matches);
  
  // Vitórias por tipo
  const rockWins = await db.select({ count: count() })
    .from(ranks)
    .where(eq(ranks.firstType, 'rock'));
    
  const paperWins = await db.select({ count: count() })
    .from(ranks)
    .where(eq(ranks.firstType, 'paper'));
    
  const scissorsWins = await db.select({ count: count() })
    .from(ranks)
    .where(eq(ranks.firstType, 'scissors'));
  
  const total = totalMatches[0].count;
  
  // Porcentagens de vitória
  const stats = {
    totalMatches: total,
    rock: {
      wins: rockWins[0].count,
      winRate: total > 0 ? ((rockWins[0].count / total) * 100).toFixed(2) : 0
    },
    paper: {
      wins: paperWins[0].count,
      winRate: total > 0 ? ((paperWins[0].count / total) * 100).toFixed(2) : 0
    },
    scissors: {
      wins: scissorsWins[0].count,
      winRate: total > 0 ? ((scissorsWins[0].count / total) * 100).toFixed(2) : 0
    }
  };
  
  // Posições (1º, 2º, 3º lugar) por tipo
  const firstPlaces = await db.select({
    rock: count(sql`CASE WHEN first_type = 'rock' THEN 1 END`),
    paper: count(sql`CASE WHEN first_type = 'paper' THEN 1 END`),
    scissors: count(sql`CASE WHEN first_type = 'scissors' THEN 1 END`)
  }).from(ranks);
  
  const secondPlaces = await db.select({
    rock: count(sql`CASE WHEN second_type = 'rock' THEN 1 END`),
    paper: count(sql`CASE WHEN second_type = 'paper' THEN 1 END`),
    scissors: count(sql`CASE WHEN second_type = 'scissors' THEN 1 END`)
  }).from(ranks);
  
  const thirdPlaces = await db.select({
    rock: count(sql`CASE WHEN third_type = 'rock' THEN 1 END`),
    paper: count(sql`CASE WHEN third_type = 'paper' THEN 1 END`),
    scissors: count(sql`CASE WHEN third_type = 'scissors' THEN 1 END`)
  }).from(ranks);
  
  stats.positions = {
    first: firstPlaces[0],
    second: secondPlaces[0],
    third: thirdPlaces[0]
  };
  
  return stats;
});

// GET: Histórico de ranks
fastify.get('/ranks', async (request, reply) => {
  const allRanks = await db.select().from(ranks);
  return allRanks;
});

// ============================================
// ROTA DE HEALTH CHECK
// ============================================

fastify.get('/', async (request, reply) => {
  return { 
    status: 'ok', 
    message: 'Rock Paper Scissors API está rodando!' 
  };
});

// Inicia o servidor
const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log('🚀 Servidor rodando em http://localhost:3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
