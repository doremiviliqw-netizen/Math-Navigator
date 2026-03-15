import { Router, type IRouter, type Request, type Response } from "express";
import { db, communityPostsTable, usersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { CreateCommunityPostBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/posts", async (_req: Request, res: Response) => {
  const posts = await db.select().from(communityPostsTable).orderBy(sql`created_at DESC`).limit(50);
  
  res.json(posts.map(p => ({
    id: p.id,
    title: p.title,
    content: p.content,
    authorName: p.authorName,
    likes: p.likes,
    tags: JSON.parse(p.tags || "[]"),
    createdAt: p.createdAt.toISOString(),
  })));
});

router.post("/posts", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  
  try {
    const body = CreateCommunityPostBody.parse(req.body);
    const users = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    const authorName = users[0]?.username || "Anonymous";
    
    const [post] = await db.insert(communityPostsTable).values({
      title: body.title,
      content: body.content,
      authorId: userId,
      authorName,
      tags: JSON.stringify(body.tags || []),
    }).returning();
    
    res.status(201).json({
      id: post.id,
      title: post.title,
      content: post.content,
      authorName: post.authorName,
      likes: post.likes,
      tags: JSON.parse(post.tags || "[]"),
      createdAt: post.createdAt.toISOString(),
    });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.post("/posts/:id/like", async (req: Request, res: Response) => {
  const postId = parseInt(req.params.id);
  await db.update(communityPostsTable)
    .set({ likes: sql`likes + 1` })
    .where(eq(communityPostsTable.id, postId));
  res.json({ success: true, message: "Post liked" });
});

export default router;
