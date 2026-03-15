import { Router, type IRouter, type Request, type Response } from "express";
import { db, tutoringsTable } from "@workspace/db";
import { BookTutoringBody } from "@workspace/api-zod";

const router: IRouter = Router();

const TUTORING_SERVICES = [
  {
    id: 1,
    name: "Индивидуальные занятия - Алгебра",
    description: "Персональный репетитор по алгебре для 7-11 классов. Подготовка к ЕНТ.",
    pricePerHour: 5000,
    currency: "KZT",
    subjects: ["Алгебра", "Квадратные уравнения", "Функции"],
    tutorName: "Айгерим Сейткали",
    rating: 4.9,
  },
  {
    id: 2,
    name: "Геометрия и Тригонометрия",
    description: "Изучение геометрии и тригонометрии с нуля. 8-11 классы.",
    pricePerHour: 4500,
    currency: "KZT",
    subjects: ["Геометрия", "Тригонометрия", "Стереометрия"],
    tutorName: "Нурлан Бекенов",
    rating: 4.7,
  },
  {
    id: 3,
    name: "Подготовка к ЕНТ",
    description: "Интенсивная подготовка к Единому Национальному Тестированию. Гарантия результата.",
    pricePerHour: 7000,
    currency: "KZT",
    subjects: ["Алгебра", "Геометрия", "Все темы ЕНТ"],
    tutorName: "Дина Ахметова",
    rating: 5.0,
  },
  {
    id: 4,
    name: "Математика 1-6 класс",
    description: "Базовые математические навыки для начальной и средней школы.",
    pricePerHour: 3000,
    currency: "KZT",
    subjects: ["Арифметика", "Дроби", "Уравнения"],
    tutorName: "Сауле Мусина",
    rating: 4.8,
  },
  {
    id: 5,
    name: "Подготовка к SAT (Math)",
    description: "Подготовка к математической части SAT для поступления за рубеж.",
    pricePerHour: 9000,
    currency: "KZT",
    subjects: ["SAT Math", "Алгебра", "Статистика"],
    tutorName: "Арман Жаксыбеков",
    rating: 4.9,
  },
];

router.get("/services", (_req: Request, res: Response) => {
  res.json(TUTORING_SERVICES);
});

router.post("/book", async (req: Request, res: Response) => {
  const userId = (req.session as any)?.userId || 0;
  
  try {
    const body = BookTutoringBody.parse(req.body);
    const service = TUTORING_SERVICES.find(s => s.id === body.serviceId);
    
    if (!service) {
      res.status(404).json({ error: "Service not found" });
      return;
    }
    
    const totalPrice = service.pricePerHour * body.duration;
    
    const [booking] = await db.insert(tutoringsTable).values({
      serviceId: body.serviceId,
      userId,
      date: body.date,
      duration: body.duration,
      totalPrice,
      notes: body.notes,
      status: "pending",
    }).returning();
    
    res.status(201).json({
      id: booking.id,
      serviceId: booking.serviceId,
      userId: booking.userId,
      date: booking.date,
      duration: booking.duration,
      totalPrice: booking.totalPrice,
      status: booking.status,
    });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

export default router;
