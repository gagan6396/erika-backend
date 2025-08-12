import { Router } from "express";
import { addReview, getAllReviews } from "../controllers/review.controller.js";
import { verifyUserJWT } from "../middlewares/userAuth.middleware.js";


const router = Router()

router.route('/addreview').post(verifyUserJWT,addReview)
router.route('/getallreviews').post(getAllReviews)


export default router