import { Router, type IRouter, type Request, type Response } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import {
  RegisterUserBody,
  LoginUserBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/register", async (req: Request, res: Response) => {
  try {
    const body = RegisterUserBody.parse(req.body);
    
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, body.email));
    if (existing.length > 0) {
      res.status(400).json({ error: "Email already registered" });
      return;
    }
    
    const passwordHash = await bcrypt.hash(body.password, 10);
    
    const [user] = await db.insert(usersTable).values({
      username: body.username,
      email: body.email,
      passwordHash,
      grade: body.grade ?? null,
      level: 1,
      xp: 0,
      isDeveloper: false,
    }).returning();
    
    (req.session as any).userId = user.id;
    
    res.status(201).json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        grade: user.grade,
        level: user.level,
        xp: user.xp,
        isDeveloper: user.isDeveloper,
        createdAt: user.createdAt.toISOString(),
      },
      token: "session",
    });
  } catch (e: any) {
    res.status(400).json({ error: e.message || "Registration failed" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const body = LoginUserBody.parse(req.body);
    
    const isDeveloper = body.email === "developer@mathkz.kz" && body.password === "dinamalika_luchshie_aitishniki2";
    
    if (isDeveloper) {
      let devUsers = await db.select().from(usersTable).where(eq(usersTable.email, "developer@mathkz.kz"));
      if (devUsers.length === 0) {
        const hash = await bcrypt.hash("dinamalika_luchshie_aitishniki2", 10);
        const [newDev] = await db.insert(usersTable).values({
          username: "Developer",
          email: "developer@mathkz.kz",
          passwordHash: hash,
          level: 99,
          xp: 9999,
          isDeveloper: true,
        }).returning();
        devUsers = [newDev];
      }
      const devUser = devUsers[0];
      (req.session as any).userId = devUser.id;
      res.json({
        user: {
          id: devUser.id,
          username: devUser.username,
          email: devUser.email,
          grade: devUser.grade,
          level: devUser.level,
          xp: devUser.xp,
          isDeveloper: true,
          createdAt: devUser.createdAt.toISOString(),
        },
        token: "session",
      });
      return;
    }
    
    const users = await db.select().from(usersTable).where(eq(usersTable.email, body.email));
    if (users.length === 0) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    
    const user = users[0];
    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    
    (req.session as any).userId = user.id;
    
    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        grade: user.grade,
        level: user.level,
        xp: user.xp,
        isDeveloper: user.isDeveloper,
        createdAt: user.createdAt.toISOString(),
      },
      token: "session",
    });
  } catch (e: any) {
    res.status(401).json({ error: e.message || "Login failed" });
  }
});

router.post("/logout", (req: Request, res: Response) => {
  req.session?.destroy(() => {
    res.json({ success: true, message: "Logged out" });
  });
});

router.get("/me", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  
  const users = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (users.length === 0) {
    res.status(401).json({ error: "User not found" });
    return;
  }
  
  const user = users[0];
  res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    grade: user.grade,
    level: user.level,
    xp: user.xp,
    isDeveloper: user.isDeveloper,
    createdAt: user.createdAt.toISOString(),
  });
});

export default router;
