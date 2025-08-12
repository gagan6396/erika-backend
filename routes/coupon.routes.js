import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { createCoupon,updateCoupon,deletedCoupon,fetchCoupon,resetCouponUsage } from "../controllers/coupon.controller.js";


const router = Router()

router.route('/addcoupon').post(verifyJWT,createCoupon)
router.route('/updatecoupon').patch(verifyJWT,updateCoupon)
router.route('/deletecoupon').delete(verifyJWT,deletedCoupon)
router.route('/fetchcoupon').get(fetchCoupon)
router.route('/resetusage').patch(verifyJWT,resetCouponUsage)


export default router