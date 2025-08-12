import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { checkAuth, refreshUserToken, refreshAdminToken } from "../controllers/auth.controller.js";

const router = Router();

router.route('/check').get(verifyJWT, checkAuth);
router.route('/refresh-user').post(refreshUserToken);
router.route('/refresh-admin').post(refreshAdminToken);

export default router;