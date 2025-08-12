import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { createDiscount, deleteDiscount, getDiscount, updateDiscount } from "../controllers/discount.controller.js";



const router = Router()


router.route('/creatediscount').post(verifyJWT,createDiscount)
router.route('/updatediscount').patch(verifyJWT,updateDiscount)
router.route('/deletediscount').delete(verifyJWT,deleteDiscount)
router.route('/getalldiscounts').get(verifyJWT,getDiscount)





export default router

