import { Router } from "express";
import { addAddress, deletAddress, getAllAddress, updateAddress } from "../controllers/address.controller.js";
import { verifyUserJWT } from "../middlewares/userAuth.middleware.js";


const router = Router()


router.route('/addnewaddress').post(verifyUserJWT,addAddress)
router.route('/deleteaddress').delete(verifyUserJWT,deletAddress)
router.route('/updateaddress').patch(verifyUserJWT,updateAddress)
router.route('/getalladdress').get(verifyUserJWT,getAllAddress)



export default router