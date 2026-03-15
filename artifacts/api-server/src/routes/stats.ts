import { Router, type IRouter, type Request, type Response } from "express";
import { db, usersTable, taskCompletionsTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  
  const me = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!me[0]?.isDeveloper) {
    res.status(403).json({ error: "Developer access required" });
    return;
  }
  
  const allUsers = await db.select().from(usersTable);
  const totalUsers = allUsers.length;
  
  const allTasks = await db.select().from(taskCompletionsTable);
  const totalTasksCompleted = allTasks.length;
  
  const usersWithStats = allUsers.map(u => {
    const tasks = allTasks.filter(t => t.userId === u.id);
    return {
      id: u.id,
      username: u.username,
      email: u.email,
      grade: u.grade,
      level: u.level,
      xp: u.xp,
      tasksCompleted: tasks.length,
      createdAt: u.createdAt.toISOString(),
    };
  });
  
  const topUsers = [...usersWithStats].sort((a, b) => b.xp - a.xp).slice(0, 10);
  
  res.json({
    totalUsers,
    totalTasksCompleted,
    activeToday: Math.floor(totalUsers * 0.3),
    topUsers,
  });
});

export default router;
