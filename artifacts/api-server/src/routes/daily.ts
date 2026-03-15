import { Router, type IRouter, type Request, type Response } from "express";
import { db, usersTable, dailyEquationsTable, dailySolvesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { SolveDailyEquationBody } from "@workspace/api-zod";

const router: IRouter = Router();

const DAILY_EQUATIONS = [
  { equation: "2x + 5 = 13", answer: "4", difficulty: "easy", xpReward: 30, hint: "Вычти 5 с обеих сторон" },
  { equation: "x² - 9 = 0", answer: "3", difficulty: "medium", xpReward: 50, hint: "x² = 9, найди корень" },
  { equation: "3x - 7 = 2x + 4", answer: "11", difficulty: "easy", xpReward: 30, hint: "Перенеси x в одну сторону" },
  { equation: "x² + 4x + 4 = 0", answer: "-2", difficulty: "medium", xpReward: 50, hint: "Это полный квадрат" },
  { equation: "5x + 3 = 3x + 11", answer: "4", difficulty: "easy", xpReward: 30, hint: "Сгруппируй подобные члены" },
  { equation: "x² - 5x + 6 = 0", answer: "2", difficulty: "hard", xpReward: 80, hint: "Найди два числа, произведение которых 6, сумма 5" },
  { equation: "4x - 8 = 2x + 6", answer: "7", difficulty: "easy", xpReward: 30, hint: "Вычти 2x с обеих сторон" },
];

router.get("/equation", async (_req: Request, res: Response) => {
  const today = new Date().toISOString().split("T")[0];
  
  let equations = await db.select().from(dailyEquationsTable).where(eq(dailyEquationsTable.date, today));
  
  if (equations.length === 0) {
    const dayIndex = new Date().getDay();
    const eq_data = DAILY_EQUATIONS[dayIndex % DAILY_EQUATIONS.length];
    const [newEq] = await db.insert(dailyEquationsTable).values({
      ...eq_data,
      date: today,
    }).returning();
    equations = [newEq];
  }
  
  const dailyRow = equations[0];
  res.json({
    id: dailyRow.id,
    equation: dailyRow.equation,
    difficulty: dailyRow.difficulty,
    xpReward: dailyRow.xpReward,
    hint: dailyRow.hint ?? undefined,
    date: dailyRow.date,
  });
});

router.post("/solve", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  
  try {
    const body = SolveDailyEquationBody.parse(req.body);
    
    const equations = await db.select().from(dailyEquationsTable).where(eq(dailyEquationsTable.id, body.equationId));
    if (equations.length === 0) {
      res.status(404).json({ error: "Equation not found" });
      return;
    }
    
    const dailyEq = equations[0];
    const isCorrect = body.answer.trim().toLowerCase() === dailyEq.answer.trim().toLowerCase() ||
                      body.answer.trim() === dailyEq.answer.trim();
    
    if (isCorrect && userId) {
      const already = await db.select().from(dailySolvesTable)
        .where(and(
          eq(dailySolvesTable.userId, userId),
          eq(dailySolvesTable.equationId, body.equationId)
        ));
      
      let newLevel: number | null = null;
      if (already.length === 0) {
        await db.insert(dailySolvesTable).values({ userId, equationId: body.equationId });
        
        const users = await db.select().from(usersTable).where(eq(usersTable.id, userId));
        const user = users[0];
        const newXp = user.xp + dailyEq.xpReward;
        const levelBefore = user.level;
        const levelAfter = Math.floor(newXp / 100) + 1;
        
        await db.update(usersTable).set({
          xp: newXp,
          level: levelAfter,
          dailyStreak: user.dailyStreak + 1,
        }).where(eq(usersTable.id, userId));
        
        if (levelAfter > levelBefore) newLevel = levelAfter;
        
        res.json({
          correct: true,
          message: "Правильно! Отличная работа!",
          xpEarned: dailyEq.xpReward,
          newLevel,
        });
      } else {
        res.json({
          correct: true,
          message: "Вы уже решили это уравнение сегодня",
          xpEarned: 0,
          newLevel: null,
        });
      }
    } else if (isCorrect) {
      res.json({ correct: true, message: "Правильно!", xpEarned: 0, newLevel: null });
    } else {
      res.json({ correct: false, message: "Неправильно. Попробуйте ещё раз!", xpEarned: 0, newLevel: null });
    }
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

export default router;
