import { Router } from "express";
import { addProduct, deleteProduct, editProduct, getAllProducts, getLimitedProducts } from "../controllers/product.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";


const router=Router()


router.route('/addproduct').post(
  verifyJWT,
    upload.fields([
      {
        name:'prodImg',
        maxCount:7
    }
    ]),
    addProduct
)
router.route('/getall').get(getAllProducts)
router.route('/getlimitedproducts').get(getLimitedProducts)
router.route('/deleteproduct').delete(verifyJWT,deleteProduct)
router.route('/editproduct').patch(verifyJWT,upload.fields([
  {
    name:'prodImg',
    maxCount:7    
  },
  {
    name:'howToImages',
    maxCount:7
  }
]),editProduct)


export default router