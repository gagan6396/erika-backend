// routes/paymentRoutes.js
import express from 'express';
import { createRazorpayOrder } from '../controllers/order.controller.js';
import { verifyPayment } from '../controllers/payment.controller.js';
import { verifyUserJWT } from "../middlewares/userAuth.middleware.js";


const router = express.Router();

router.post('/create-razorpay-order', createRazorpayOrder);
router.route('/verify').post(verifyUserJWT, verifyPayment);

export default router;
