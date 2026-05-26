import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { listSaved, saveFreelancer, unsaveFreelancer } from "../controllers/saved.controller.js";

const router = Router();

router.use(authenticate);
router.get("/", listSaved);
router.post("/:freelancerId", saveFreelancer);
router.delete("/:freelancerId", unsaveFreelancer);

export default router;
