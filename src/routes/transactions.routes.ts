import { Router } from "express";
import {
  cancelLimitOrder,
  closeMarketOrder,
  createLimitOrder,
  createMarketOrder,
  transferFunds,
} from "../controllers/transactions.controllers";

const router = Router();

router.post("/transfer-funds", transferFunds);
router.post("/create-market-order", createMarketOrder);
router.post("/close-market-order", closeMarketOrder);
router.post("/create-limit-order", createLimitOrder);
router.post("/cancel-limit-order", cancelLimitOrder);

export default router;
