import { Router } from "express";
import { createPaidOrder, createOrder, createRazorpayOrder, deleteOrder, getAllOrders, getEveryOrder, updateStatus } from "../controllers/order.controller.js";
import { verifyUserJWT } from "../middlewares/userAuth.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router()

router.route('/create').post(verifyUserJWT, createOrder)
router.route('/create-razorpay-order').post(verifyUserJWT, createRazorpayOrder)
router.route('/create-paid-order').post(verifyUserJWT, createPaidOrder)
router.route('/getorders').post(verifyUserJWT, getAllOrders)
router.route('/geteveryorder').post(verifyJWT, getEveryOrder)
router.route('/updatestatus').patch(verifyUserJWT, updateStatus)
router.route('/deleteorder').delete(verifyUserJWT, deleteOrder)

export default router
