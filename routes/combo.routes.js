import { Router } from "express";
import { createCombo, deleteCombo, editCombo, getAllCombos } from "../controllers/combo.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";


const router = Router()

router.route('/addcombo').post(verifyJWT,upload.fields([
    {
        name:'comboImg',
        maxCount:4
    }
]),createCombo)
router.route('/editcombo').patch(verifyJWT,upload.fields([{
    name:'comboImg',
    maxCount:4
}]),editCombo)

router.route('/deletecombo').delete(verifyJWT,deleteCombo)
router.route('/getallcombos').get(verifyJWT,getAllCombos)



export default router