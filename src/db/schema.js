

import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';

// Tabela Rock
export const rocks = sqliteTable('rocks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  txtImg: text('txt_img').notNull() // Emoji: 🗿🧱🪨
});

// Tabela Paper
export const papers = sqliteTable('papers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  txtImg: text('txt_img').notNull() // Emoji: 📜🗂️📋
});

// Tabela Scissors
export const scissors = sqliteTable('scissors', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  txtImg: text('txt_img').notNull() // Emoji: ✂️⚔️🛠️
});

// Tabela Match
export const matches = sqliteTable('matches', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  size: integer('size').notNull(), // Quantidade de objetos na partida
  winnerId: integer('winner_id').default(-1), // -1 = jogo não finalizado
  winnerType: text('winner_type'), // 'rock', 'paper', 'scissors'
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
});

// Tabela Rank
export const ranks = sqliteTable('ranks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  matchId: integer('match_id').notNull().references(() => matches.id),
  firstId: integer('first_id').notNull(), // Vencedor
  firstType: text('first_type').notNull(), // Tipo do vencedor
  secondId: integer('second_id').notNull(), // Vice
  secondType: text('second_type').notNull(),
  thirdId: integer('third_id').notNull(), // Terceiro lugar
  thirdType: text('third_type').notNull()
});
