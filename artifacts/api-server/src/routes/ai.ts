import { Router, type IRouter, type Request, type Response } from "express";
import OpenAI from "openai";
import { AiChatBody, SolveImageTaskBody } from "@workspace/api-zod";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

router.post("/chat", async (req: Request, res: Response) => {
  try {
    const body = AiChatBody.parse(req.body);
    
    const messages: any[] = [
      {
        role: "system",
        content: `Ты - умный математический репетитор для учеников с 1 по 11 класс. 
Твоё имя - MathAI. Ты помогаешь решать математические задачи, объясняешь формулы и концепции.
Отвечай на том языке, на котором задан вопрос (казахский, русский или английский).
При решении задач объясняй каждый шаг подробно.
Используй простые объяснения для младших классов и более сложные - для старших.
Поддерживай и мотивируй учеников.`,
      },
      ...(body.history || []).map((m: any) => ({ role: m.role, content: m.content })),
      { role: "user", content: body.message },
    ];
    
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages,
      max_tokens: 1500,
    });
    
    const response = completion.choices[0]?.message?.content || "Извините, не могу ответить сейчас.";
    res.json({ response });
  } catch (e: any) {
    console.error("AI chat error:", e);
    res.status(500).json({ error: "AI service unavailable" });
  }
});

router.post("/solve-image", async (req: Request, res: Response) => {
  try {
    const body = SolveImageTaskBody.parse(req.body);
    
    const messages: any[] = [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `${body.question || "Реши эту математическую задачу"} и объясни пошагово на том языке, на котором написана задача. 
Формат ответа:
1. Сначала опиши задачу
2. Потом реши её шаг за шагом
3. Дай окончательный ответ`,
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${body.imageBase64}`,
            },
          },
        ],
      },
    ];
    
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages,
      max_tokens: 2000,
    });
    
    const fullResponse = completion.choices[0]?.message?.content || "";
    const lines = fullResponse.split("\n").filter((l: string) => l.trim());
    
    res.json({
      problem: lines[0] || "Задача из изображения",
      solution: fullResponse,
      steps: lines.filter((l: string, i: number) => i > 0),
    });
  } catch (e: any) {
    console.error("AI solve-image error:", e);
    res.status(500).json({ error: "AI image processing failed" });
  }
});

export default router;
