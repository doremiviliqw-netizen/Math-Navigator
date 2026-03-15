import { Router, type IRouter, type Request, type Response } from "express";
import { db, usersTable, taskCompletionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response) => {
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
  const allTasks = await db.select().from(taskCompletionsTable);
  
  res.json(allUsers.map(u => ({
    id: u.id,
    username: u.username,
    email: u.email,
    grade: u.grade,
    level: u.level,
    xp: u.xp,
    tasksCompleted: allTasks.filter(t => t.userId === u.id).length,
    createdAt: u.createdAt.toISOString(),
  })));
});

export default router;
