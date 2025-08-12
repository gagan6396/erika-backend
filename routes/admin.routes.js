import { Router } from "express";
import { upload } from "../middlewares/multer.middleware.js";
import {adminLogin,getBanners,getAdminDetails, adminLogout, forgotPassword, registerAdmin, updateAdminPassword, uploadBanner, deleteBanner, contactFormData, debugCookies} from '../controllers/admin.controller.js'
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router=Router()


router.route('/registerAdmin').post(registerAdmin)
router.route('/adminLogin').post(adminLogin)
router.route('/adminLogout').get(verifyJWT, adminLogout)
router.route('/test').get((req, res) => res.json({ message: 'Admin routes working' }))
router.route('/forgotPassword').post(forgotPassword)
router.route('/updatePassword').post(updateAdminPassword)
router.route('/uploadbanner').post(
    verifyJWT,
    upload.fields([
        {
            name:'banner',
            maxCount:7
        }
    ]),
    uploadBanner
)

router.route('/getbanners').get(getBanners)
router.route('/deleteurl').delete(verifyJWT,deleteBanner)
router.route('/getadmin').get(verifyJWT,getAdminDetails)
router.route('/contactform').post(contactFormData)
router.route('/debug-cookies').get(debugCookies)


export default router