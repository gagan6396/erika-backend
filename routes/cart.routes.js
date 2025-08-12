import { Router } from "express";
import { addToCart, getAllCart, removeFromCart, updateCart, clearCart } from "../controllers/cart.controller.js";
import { verifyUserJWT } from "../middlewares/userAuth.middleware.js";

const router = Router()

router.route('/cartItems').post(verifyUserJWT,addToCart)
router.route('/getAllItems').get(verifyUserJWT,getAllCart)
router.route('/updateCart').patch(verifyUserJWT,updateCart)
router.route('/removeItem').delete(verifyUserJWT,removeFromCart)
router.route('/clear').delete(verifyUserJWT,clearCart)

export default router