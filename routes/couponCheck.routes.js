import { Router } from "express";
import { verifyUserJWT } from "../middlewares/userAuth.middleware.js";
import { checkValidCoupon } from "../controllers/couponCheck.controller.js";
import { usedCoupon } from "../controllers/coupon.controller.js";


const router = Router()


router.route('/checkcoupon').post(verifyUserJWT,checkValidCoupon)
router.route('/couponcode').post(verifyUserJWT,usedCoupon)


export default router