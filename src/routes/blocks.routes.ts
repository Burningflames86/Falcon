import { Router } from "express";
import { prefetchLatestBlock } from "../controllers/blocks.controllers";

const router = Router();

router.get("/prefetch-latest-block", prefetchLatestBlock);

export default router;
