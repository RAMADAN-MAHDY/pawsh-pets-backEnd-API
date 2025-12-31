import { Router } from "express";
import { searchProducts, suggestProducts } from "../controller/search.js";

const router = Router();
router.get("/search/suggest", suggestProducts);
router.get("/search", searchProducts);
export default router;
