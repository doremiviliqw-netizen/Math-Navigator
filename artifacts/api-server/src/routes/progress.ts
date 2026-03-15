import { Router, type IRouter, type Request, type Response } from "express";
import { db, usersTable, taskCompletionsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { CompleteTaskBody } from "@workspace/api-zod";

const router: IRouter = Router();

async function getUserProgressData(userId: number) {
  const users = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (users.length === 0) return null;
  const user = users[0];
  
  const tasks = await db.select().from(taskCompletionsTable).where(eq(taskCompletionsTable.userId, userId));
  
  const topicMap: Record<string, number> = {};
  for (const t of tasks) {
    topicMap[t.topicId] = (topicMap[t.topicId] || 0) + 1;
  }
  
  const topicProgress = Object.entries(topicMap).map(([topic, completed]) => ({
    topic,
    completed,
    total: 10,
  }));
  
  return {
    userId: user.id,
    level: user.level,
    xp: user.xp,
    tasksCompleted: tasks.length,
    topicProgress,
    dailyStreak: user.dailyStreak,
  };
}

router.get("/:id/progress", async (req: Request, res: Response) => {
  const userId = parseInt(req.params.id);
  const progress = await getUserProgressData(userId);
  if (!progress) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(progress);
});

router.post("/complete-task", async (req: Request, res: Response) => {
  const sessionUserId = (req.session as any)?.userId;
  if (!sessionUserId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  
  try {
    const body = CompleteTaskBody.parse(req.body);
    const xpReward = body.xpReward ?? 10;
    
    await db.insert(taskCompletionsTable).values({
      userId: sessionUserId,
      taskType: body.taskType,
      topicId: body.topicId,
      xpEarned: xpReward,
    });
    
    const users = await db.select().from(usersTable).where(eq(usersTable.id, sessionUserId));
    const user = users[0];
    const newXp = user.xp + xpReward;
    const newLevel = Math.floor(newXp / 100) + 1;
    
    await db.update(usersTable)
      .set({ xp: newXp, level: newLevel })
      .where(eq(usersTable.id, sessionUserId));
    
    const progress = await getUserProgressData(sessionUserId);
    res.json(progress);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

export { getUserProgressData };
export default router;
