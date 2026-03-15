import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const taskCompletionsTable = pgTable("task_completions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  taskType: text("task_type").notNull(),
  topicId: text("topic_id").notNull(),
  xpEarned: integer("xp_earned").notNull().default(10),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
});

export const dailyEquationsTable = pgTable("daily_equations", {
  id: serial("id").primaryKey(),
  equation: text("equation").notNull(),
  answer: text("answer").notNull(),
  difficulty: text("difficulty").notNull().default("medium"),
  xpReward: integer("xp_reward").notNull().default(50),
  hint: text("hint"),
  date: text("date").notNull().unique(),
});

export const dailySolvesTable = pgTable("daily_solves", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  equationId: integer("equation_id").notNull(),
  solvedAt: timestamp("solved_at").notNull().defaultNow(),
});

export const insertTaskCompletionSchema = createInsertSchema(taskCompletionsTable).omit({ id: true, completedAt: true });
export type InsertTaskCompletion = z.infer<typeof insertTaskCompletionSchema>;
export type TaskCompletion = typeof taskCompletionsTable.$inferSelect;

export const insertDailyEquationSchema = createInsertSchema(dailyEquationsTable).omit({ id: true });
export type InsertDailyEquation = z.infer<typeof insertDailyEquationSchema>;
export type DailyEquation = typeof dailyEquationsTable.$inferSelect;
