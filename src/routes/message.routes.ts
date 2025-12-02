import { Router } from "express";
import { getRawMessage } from "../controllers/message.controllers";

const router = Router();

router.put("/get-raw-message", getRawMessage);

export default router;
