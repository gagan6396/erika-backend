import { Router } from "express";
import { registerUser,userLogin,userLogout,getCurrentUser, forgotUserPassword, resetPassword, getAllProducts, getUserbyId, debugUserCookies, getAllProds, getValuePacks, verifyOTPAndCompleteRegistration, resendRegistrationOTP, registerUserMobile } from "../controllers/user.controller.js";
import { verifyUserJWT } from "../middlewares/userAuth.middleware.js";
import { fastTest } from "../controllers/fast.controller.js";

const router= Router()


router.route('/registeruser').post(registerUser)
router.route('/registeruser-mobile').post(registerUserMobile)
router.route('/userlogin').post(userLogin)
router.route('/userlogout').get(verifyUserJWT,userLogout)
router.route('/getcurrentuser').get(verifyUserJWT,getCurrentUser)
router.route('/forgotuserpassword').post(forgotUserPassword)
router.route('/resetuserpassword').post(resetPassword)
router.route('/getallproducts').get(getAllProducts)
router.route('/getallprods').get(getAllProds)
router.route('/getvaluepacks').post(getValuePacks)
router.route('/getuserbyid').post(getUserbyId)
router.route('/debug-cookies').get(debugUserCookies)
router.route('/verify-otp-register').post(verifyOTPAndCompleteRegistration)
router.route('/resend-registration-otp').post(resendRegistrationOTP)
router.route('/fastsms').post(fastTest)


export default router