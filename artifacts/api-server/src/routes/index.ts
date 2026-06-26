import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import foodsRouter from "./foods";
import mealsRouter from "./meals";
import waterRouter from "./water";
import ramadanRouter from "./ramadan";
import challengesRouter from "./challenges";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/foods", foodsRouter);
router.use("/meals", mealsRouter);
router.use("/water", waterRouter);
router.use("/ramadan", ramadanRouter);
router.use("/challenges", challengesRouter);
router.use("/ai", aiRouter);

export default router;
