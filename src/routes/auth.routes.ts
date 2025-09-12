import { Router } from "express";
import {
  authorizeUser,
  createNewTokens,
} from "../controllers/auth.controllers";

const router = Router();

router.post("/authorize-user", authorizeUser);
router.post("/create-new-tokens", createNewTokens);
export default router;
