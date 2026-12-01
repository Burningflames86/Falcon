import { Router } from "express";
import {
  createNewTokens,
  walletLogOut,
  walletSignIn,
} from "../controllers/auth.controllers";

const router = Router();

router.put("/wallet-sign-in", walletSignIn);
router.post("/wallet-log-out", walletLogOut);
router.post("/create-new-tokens", createNewTokens);

export default router;
