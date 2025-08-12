import { Router } from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { addCategory, deleteCategory, editCategory, getAllCategories } from "../controllers/category.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router= Router()


router.route('/addcategory').post(verifyJWT,upload.fields([
    {
        name:'catImg',
        maxCount:4
    }
]),addCategory)
router.route('/getallcategories').get(getAllCategories)
router.route('/deletecategory').delete(verifyJWT,deleteCategory)
router.route('/editcategory').patch(verifyJWT,upload.fields([
    {
        name:'catImg',
        maxCount:4
    }
]),editCategory)



export default router