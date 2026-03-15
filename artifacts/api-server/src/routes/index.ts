import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import progressRouter from "./progress";
import dailyRouter from "./daily";
import communityRouter from "./community";
import aiRouter from "./ai";
import tutoringRouter from "./tutoring";
import statsRouter from "./stats";
import usersRouter from "./users";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/progress", progressRouter);
router.use("/users", progressRouter);
router.use("/daily", dailyRouter);
router.use("/community", communityRouter);
router.use("/ai", aiRouter);
router.use("/tutoring", tutoringRouter);
router.use("/stats", statsRouter);

export default router;
