import { Client } from "../models/client.schema.js";
import bcrypt from "bcryptjs";
import axios from "axios";
import crypto from 'crypto';
import nodemailer from 'nodemailer'
import jwt from 'jsonwebtoken'
import { clientDetails } from "../models/clientDetails.schema.js";
import { Product } from "../models/product.schema.js";
import { getLoginCookieOptions, getLogoutCookieOptions } from "../utils/cookieUtils.js";

// User-specific token generation function for Client model
const generateUserAccessandRefreshToken = async (userId) => {
    try {
        const client = await Client.findById(userId)
        const accessToken = client.generateAccessToken();
        const ref = client.generateRefreshToken()

        client.clientRefreshToken = ref
        await client.save({validateBeforeSave: false})

        return {accessToken, ref}
    } catch (error) {
        console.log(error);
        throw new Error("Token generation failed")
    }
}

// const registerUser=async(req,res)=>{

//    try {
//      const {reg_email,reg_password,mobile_no,firstname,lastname,referralCode}=req.body
//      console.log('🔐 Register request body:', req.body);
     
//      // Validation - make mobile_no optional
//      if(!reg_email || !reg_password){
//          return res.status(400).json({message:"Email and password are required"})
//      }
 
//      // Check if user already exists by email
//      const existingUserByEmail = await Client.findOne({email: reg_email})
//      if(existingUserByEmail){
//          return res.status(400).json({message:"User with this email already exists"})
//      }
 
//      // Check if user already exists by mobile number (if provided)
//      if(mobile_no) {
//          const existingUserByMobile = await Client.findOne({mobile_no: parseInt(mobile_no)})
//          if(existingUserByMobile){
//              return res.status(400).json({message:"User with this mobile number already exists"})
//          }
//      }
 
//      const pass = await bcrypt.hash(reg_password,10)
 
//      // Generate a unique mobile number if not provided
//      let finalMobileNo = mobile_no;
//      if(!finalMobileNo) {
//         return res.status(400).json({messsage:"Mobile number is required"})
//          }
     
 
//      const user = await  Client.create({
//          email:reg_email,
//          password:pass,
//          firstname: firstname || reg_email.split('@')[0], // Use email prefix if no firstname
//          lastname: lastname || '',
//          mobile_no: parseInt(finalMobileNo),
//          referrer:referralCode || null
//      })
 
//      if(!user){
//          return res.status(400).json({message:"Unable to create user in database"})
//      }
 
//      // Return user without sensitive data
//      const userResponse = {
//          _id: user._id,
//          email: user.email,
//          firstname: user.firstname,
//          lastname: user.lastname,
//          mobile_no: user.mobile_no,
//          referrer:referralCode || null
         
//      }
 
//      console.log('🔐 User registered successfully:', userResponse);
 
//      return res.status(201).json({message:"User registered successfully",user: userResponse})
//    } catch (error) {
//      console.error('🔐 Register error:', error);
//      return res.status(500).json({message:"Something went wrong during registration",error: error.message})
//    }

// }


const registerUser = async (req, res) => {
    try {
        const { reg_email, reg_password, mobile_no, firstname, lastname, referralCode } = req.body;
        console.log('🔐 Register request body (Send OTP):', req.body);
        console.log('🔐 TYPEOF:', typeof(mobile_no));
        
        // Validation
        if (!reg_email || !reg_password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        if (!mobile_no) {
            return res.status(400).json({ message: "Mobile number is required" });
        }

        // Check if user already exists by email and is verified
        const existingUserByEmail = await Client.findOne({ email: reg_email });
        if (existingUserByEmail && existingUserByEmail.isVerified===true ) {
            return res.status(400).json({ message: "User with this email already exists" });
        }

        // Check if user already exists by mobile number and is verified
        const existingUserByMobile = await Client.findOne({ mobile_no: parseInt(mobile_no) });
        console.log(" I am here:: ",existingUserByMobile);
        
        if (existingUserByMobile && existingUserByMobile.isVerified===true) {
            return res.status(400).json({ message: "User with this mobile number already exists" });
        }

        // Generate OTP
        const otpCode = crypto.randomInt(100000, 999999).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

        // Hash password
        const hashedPassword = await bcrypt.hash(reg_password, 10);

        // Prepare user data
        const userData = {
            email: reg_email,
            password: hashedPassword,
            firstname: firstname || reg_email.split('@')[0],
            lastname: lastname || '',
            mobile_no: parseInt(mobile_no),
            referrer: referralCode || null,
            otpCode: otpCode,
            otpExpiry: otpExpiry,
            isVerified: false
        };

        // Create or update user record (for unverified users)
        let user;
        if (existingUserByEmail && !existingUserByEmail.isVerified) {
            // Update existing unverified user with new data and OTP
            user = await Client.findOneAndUpdate(
                { email: reg_email },
                userData,
                { new: true, upsert: true }
            );
        } else {
            // Create new user record
            user = await Client.create(userData);
        }

        if (!user) {
            return res.status(400).json({ message: "Unable to create user record" });
        }


        const transporter = nodemailer.createTransport({
            service: 'gmail', // or 'hotmail', etc.
            auth: {
              user: "gagandhyani17@gmail.com", // your email
              pass: process.env.EMAIL_KEY  // your app password
            }
          });
        // Send OTP email
        const mailOptions = {
            from: 'Erika',
            to: reg_email,
            subject: 'Registration OTP - Verify Your Email',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                    <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <h2 style="color: #a75ea7; margin: 0;">Welcome to Erika!</h2>
                            <p style="color: #666; margin: 10px 0 0 0;">Verify your email to complete registration</p>
                        </div>
                        
                        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
                            <p style="margin: 0 0 10px 0; color: #333;">Your verification code is:</p>
                            <h1 style="color: #a75ea7; font-size: 36px; margin: 10px 0; letter-spacing: 8px; font-family: 'Courier New', monospace;">${otpCode}</h1>
                        </div>
                        
                        <div style="margin: 25px 0; padding: 15px; background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px;">
                            <p style="margin: 0; color: #856404; font-size: 14px;">
                                <strong>⏰ Important:</strong> This OTP will expire in 10 minutes. Please verify your email as soon as possible.
                            </p>
                        </div>
                        
                        <div style="text-align: center; margin: 25px 0;">
                            <p style="color: #666; margin: 0;">Hello <strong>${firstname || 'User'}</strong>,</p>
                            <p style="color: #666; margin: 10px 0 0 0;">Thank you for joining us! Enter the verification code above to activate your account.</p>
                        </div>
                        
                        <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
                            <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
                                If you didn't request this registration, please ignore this email.<br>
                                This is an automated message, please do not reply.
                            </p>
                        </div>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        console.log('🔐 OTP sent successfully to:', reg_email);

        return res.status(200).json({
            message: "OTP sent successfully to your email",
            email: reg_email,
            otpSent: true
        });

    } catch (error) {
        console.error('🔐 Register (Send OTP) error:', error);
        return res.status(500).json({
            message: "Something went wrong while sending OTP",
            error: error.message
        });
    }
};





const registerUserMobile = async (req, res) => {
    try {
        const { reg_email, reg_password, mobile_no, firstname, lastname, referralCode } = req.body;
        console.log('🔐 Register request body (Send OTP):', req.body);
        console.log('🔐 TYPEOF:', typeof(mobile_no));
        
        // Validation
        if (!mobile_no || !reg_password) {
            return res.status(400).json({ message: "Mobile number or password are required" });
        }

        if (!mobile_no) {
            return res.status(400).json({ message: "Mobile number is required" });
        }

        // Check if user already exists by email and is verified
        const existingUserByEmail = await Client.findOne({ email: reg_email });
        if (existingUserByEmail && existingUserByEmail.isVerified===true ) {
            return res.status(400).json({ message: "User with this email already exists" });
        }

        // Check if user already exists by mobile number and is verified
        const existingUserByMobile = await Client.findOne({ mobile_no: parseInt(mobile_no) });
        console.log(" I am here:: ",existingUserByMobile);
        
        if (existingUserByMobile && existingUserByMobile.isVerified===true) {
            return res.status(400).json({ message: "User with this mobile number already exists" });
        }

        // Generate OTP
        const otpCode = crypto.randomInt(100000, 999999).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

        // Hash password
        const hashedPassword = await bcrypt.hash(reg_password, 10);

        // Prepare user data
        const userData = {
            email: reg_email,
            password: hashedPassword,
            firstname: firstname || reg_email.split('@')[0],
            lastname: lastname || '',
            mobile_no: parseInt(mobile_no),
            referrer: referralCode || null,
            otpCode: otpCode,
            otpExpiry: otpExpiry,
            isVerified: false
        };

        // Create or update user record (for unverified users)
        let user;
        if (existingUserByMobile && !existingUserByMobile.isVerified) {
            // Update existing unverified user with new data and OTP
            user = await Client.findOneAndUpdate(
                { mobile_no: mobile_no },
                userData,
                { new: true, upsert: true }
            );
        } else {
            // Create new user record
            user = await Client.create(userData);
        }

        if(!user){
            return res.status(400).json({message:"Unable to create user"})
        }

        if (!mobile_no || !/^[6-9]\d{9}$/.test(mobile_no)) {
            return res.status(400).json({ message: "Invalid phone number" });
          }
      
          const response= await axios.post(
            'https://www.fast2sms.com/dev/bulkV2',
            {
              route: 'q',
              message: `The OTP to register with Erika is ${otpCode}`,
              language: 'english',
              numbers: mobile_no,
            },
            {
              headers: {
                authorization: 'kqZ3VP6uNhmsU9IFb4oJ2wAjQn0CdDt1LHaRvfzKGW85ipOEcT01LfF2iAy46ZakjzMhHw7vOQPINtX8',
                'Content-Type': 'application/json',
              },
            }
          );
      
          // Forward Fast2SMS response if needed
          return res.status(200).json({
            message: "Message sent successfully",
            data: response.data
          });
      
        } 



        // console.log('🔐 OTP sent successfully to:', mobile_no);

        // return res.status(200).json({
        //     message: "OTP sent successfully to your mobile number",
        //     mobile_no: mobile_no,
        //     otpSent: true
        // });

     catch (error) {
        const errData = error.response?.data || error.message;
        console.error("Fast2SMS error:", errData);
        return res.status(500).json({
          message: "Failed to send message",
          error: errData
        });
      }
}






// New function to verify OTP and complete registration
const verifyOTPAndCompleteRegistration = async (req, res) => {
    try {
        const { reg_email, otpCode } = req.body;
        console.log('🔐 Verify OTP request:', { reg_email, otpCode });

        if (!reg_email || !otpCode) {
            return res.status(400).json({ message: "Email and OTP are required" });
        }

        // Find user with matching email and OTP
        const user = await Client.findOne({
            email: reg_email,
            otpCode: otpCode,
            otpExpiry: { $gt: new Date() }, // OTP not expired
            isVerified: false
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        // Mark user as verified and clear OTP data
        user.isVerified = true;
        user.otpCode = undefined;
        user.otpExpiry = undefined;
        await user.save();

        // Return user data without sensitive information
        const userResponse = {
            _id: user._id,
            email: user.email,
            firstname: user.firstname,
            lastname: user.lastname,
            mobile_no: user.mobile_no,
            referrer: user.referrer,
            isVerified: user.isVerified
        };

        console.log('🔐 User registered and verified successfully:', userResponse);

        return res.status(201).json({
            message: "Registration completed successfully",
            user: userResponse
        });

    } catch (error) {
        console.error('🔐 Verify OTP error:', error);
        return res.status(500).json({
            message: "Something went wrong during OTP verification",
            error: error.message
        });
    }
};

const verifyMobileOTPAndCompleteRegistration = async (req, res) => {
    try {
        const { reg_mobile_no, otpCode } = req.body;
        console.log('🔐 Verify Mobile OTP request:', { reg_mobile_no, otpCode });

        if (!reg_mobile_no || !otpCode) {
            return res.status(400).json({ message: "Mobile number and OTP are required" });
        }

        // Find user with matching mobile number and OTP
        const user = await Client.findOne({
            mobile_no: parseInt(reg_mobile_no),
            otpCode: otpCode,
            otpExpiry: { $gt: new Date() }, // OTP not expired
            isVerified: false
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        // Mark user as verified and clear OTP data
        user.isVerified = true;
        user.otpCode = undefined;
        user.otpExpiry = undefined;
        await user.save();

        // Return user data without sensitive information
        const userResponse = {
            _id: user._id,
            email: user.email,
            firstname: user.firstname,
            lastname: user.lastname,
            mobile_no: user.mobile_no,
            referrer: user.referrer,
            isVerified: user.isVerified
        };

        console.log('🔐 User registered and verified successfully via mobile:', userResponse);

        return res.status(201).json({
            message: "Registration completed successfully via mobile verification",
            user: userResponse
        });

    } catch (error) {
        console.error('🔐 Verify Mobile OTP error:', error);
        return res.status(500).json({
            message: "Something went wrong during mobile OTP verification",
            error: error.message
        });
    }
};

const resendRegistrationOTP = async (req, res) => {
    try {
        const { reg_email } = req.body;

        if (!reg_email) {
            return res.status(400).json({ message: "Email is required" });
        }

        // Find unverified user
        const user = await Client.findOne({
            email: reg_email,
            isVerified: false
        });

        if (!user) {
            return res.status(404).json({ message: "User not found or already verified" });
        }

        // Generate new OTP
        const otpCode = crypto.randomInt(100000, 999999).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        // Update user with new OTP
        user.otpCode = otpCode;
        user.otpExpiry = otpExpiry;
        await user.save();


        const transporter = nodemailer.createTransport({
            service: 'gmail', // or 'hotmail', etc.
            auth: {
              user: "gagandhyani17@gmail.com", // your email
              pass: process.env.EMAIL_KEY  // your app password
            }
          });

        // Send new OTP email
        const mailOptions = {
            from: 'Erika',
            to: reg_email,
            subject: 'Registration OTP - Resend',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                    <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <h2 style="color: #a75ea7; margin: 0;">OTP Resent</h2>
                            <p style="color: #666; margin: 10px 0 0 0;">Here's your new verification code</p>
                        </div>
                        
                        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
                            <p style="margin: 0 0 10px 0; color: #333;">Your new verification code is:</p>
                            <h1 style="color: #a75ea7; font-size: 36px; margin: 10px 0; letter-spacing: 8px; font-family: 'Courier New', monospace;">${otpCode}</h1>
                        </div>
                        
                        <div style="margin: 25px 0; padding: 15px; background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px;">
                            <p style="margin: 0; color: #856404; font-size: 14px;">
                                <strong>⏰ This OTP will expire in 10 minutes.</strong>
                            </p>
                        </div>
                        
                        <p style="color: #666; text-align: center;">Hello <strong>${user.firstname}</strong>, you requested a new verification code.</p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        return res.status(200).json({
            message: "OTP resent successfully",
            email: reg_email
        });

    } catch (error) {
        console.error('🔐 Resend OTP error:', error);
        return res.status(500).json({
            message: "Something went wrong while resending OTP",
            error: error.message
        });
    }
};




const userLogin=async(req,res)=>{
    try {
        
        const {email,password} = req.body
        const token = req.cookies.accessToken
        
        console.log(email,password);


      if(token){
        return res.status(400).json({message:"User already logged in"})
      }
 
     
 
     if(!email || !password){
         return res.status(400).json({message:"fields cannot be empty"})
     }
 
     const user= await Client.findOne({email})

     
     
     if(!user){
         return res.status(400).json({messge:"User with this email does not exist"})
        }

        if(!user.isVerified){
            return res.status(400).json({message:"User is not verified"})
        }
 
 
     const pass =await bcrypt.compare(password,user.password)
 
     if(!pass){
         return res.status(400).json({message:"password is incorrect"})
     }


 
     const {accessToken,ref}=await generateUserAccessandRefreshToken(user._id)
    //  console.log("Outside of the function ",accessToken,ref);
     
 
     const loggedInUser = await Client.findById(user._id).select("-clientRefreshToken -password")

     // Cookie options that work in both development and production
     const options = getLoginCookieOptions();

     return res.status(200).cookie("clientAccessToken",accessToken,options).cookie("clientRefreshToken",ref,options).json({message:"User login successful",loggedInUser})


   } catch (error) {
    return res.status(400).json({message:"Something went wrong ERR : ",error })
    
   }

}

const userLogout=async(req,res)=>{
    try {
        // Get user ID from the authenticated request
        const userId = req.client?._id
        
        if (!userId) {
            return res.status(401).json({message: "User not authenticated"})
        }

        // Clear refresh token from database
        await Client.findByIdAndUpdate(
            userId,
            {
                $unset: {
                    clientRefreshToken: 1
                }
            },
            {new: true}
        )

        // Get current cookies for debugging
        console.log("Current cookies before logout:", req.cookies)
        
        // Try multiple cookie clearing approaches for better compatibility
        const approaches = [
            // Approach 1: Use utility function
            getLogoutCookieOptions(),
            // Approach 2: Minimal options
            {
                path: '/'
            },
            // Approach 3: Force expire with past date
            {
                path: '/',
                expires: new Date('1970-01-01')
            }
        ]

        console.log("Attempting to clear cookies with multiple approaches...")

        // Try all approaches for both cookies
        approaches.forEach((cookieOptions, index) => {
            console.log(`Trying approach ${index + 1}:`, cookieOptions)
            res.clearCookie("clientAccessToken", cookieOptions)
            res.clearCookie("clientRefreshToken", cookieOptions)
        })

        // Also try setting cookies to empty values
        res.cookie("clientAccessToken", "", { 
            ...getLogoutCookieOptions(),
            expires: new Date(0) 
        })
        res.cookie("clientRefreshToken", "", { 
            ...getLogoutCookieOptions(),
            expires: new Date(0) 
        })

        return res.status(200).json({
            message: "User has been logged out successfully", 
            success: true,
            cookiesCleared: true,
            approachesUsed: approaches.length
        })
    } catch (error) {
        console.error("Logout error:", error)
        return res.status(500).json({message: "Error during logout", error: error.message})
    }
}

const getCurrentUser= async(req,res)=>{

    if(!req.client){
        return res.status(400).json({message:"User not loggedin"})
    }
    const client = req.client

    return res.status(200).json({message:"User fetcehed",client})
}

const forgotUserPassword = async(req,res)=>{     //to be completed

   try {
     const {email} = req.body
 
     if(!email){
         return res.status(400).json({message:"Fields cannot be empty"})
     }
 
     const user= await Client.findOne({email})
 
     if(!user){
         return res.status(400).json({message:"User with this email does not exist"})
     }

     const resetToken= await jwt.sign(
        {
            _id: user._id,
        },
        "resetTokenSecret",
        {
            expiresIn:"1h"
        }
    )

    user.resetToken=resetToken
    await user.save({validateBeforeSave:true})

     const transporter = nodemailer.createTransport({
         service: 'gmail', // or 'hotmail', etc.
         auth: {
           user: "gagandhyani17@gmail.com", // your email
           pass: process.env.EMAIL_KEY  // your app password
         }
       });
   
       // 2. Email options
       const mailOptions = {
         from: '"Erika" ', // sender address
         to: `${email}`,            // receiver
         subject: 'Test Email ✔️',
         text: 'Hello from Node.js!',
         html: `
         <a 
           href="http://localhost:5173/resetuserpassword?id=${resetToken}" 
           target="_blank"
           style="
             padding: 10px 20px;
             background-color: #4CAF50;
             color: white;
             text-decoration: none;
             border-radius: 5px;
             display: inline-block;
           "
         >
           Reset Here
         </a>
       `
       
     };
     
     const info = await transporter.sendMail(mailOptions);
     console.log(info);
     
     return res.status(200).json({message:"Email has been sent"})

   } catch (error) {

        console.log("Somthing broke ERR :: ",error);
        return res.status(400).json({message:"something is not right ",error})
        


   }
// this function needs to be completed as it is not fully functional and logical

}

const resetPassword=async(req,res)=>{
    const {password,confirmPassword,token}=req.body

    if(!password || !confirmPassword){
        return req.status(400).json({message:"Fields cannot be empty"})
    }
    if(password != confirmPassword){
        return res.status(200).json({message:"Passwords does not match"})
    }


    if(!token){
        return res.status(400).json({message:"No token recieved or invalid token"})
    }

    const userid = jwt.verify(token,"resetTokenSecret")

    if(!userid){
        return res.status(400).json({message:"INvalid token recieved"})
    }

    // const user= await Client.findByIdAndUpdate(userid,
    //     {
    //         $unset:{
    //             refreshToken:1
    //         }
    //     },
    //     {new:true}
    // )

    const pass = await bcrypt.hash(confirmPassword,10)

    const updatedPass = await Client.findByIdAndUpdate(
        userid,
        {
            $set:{
                password:pass,
            },
            $unset:{
                resetToken:1
            },
        },
        {new:true}
    )

    if(!updatedPass){
        return res.status(400).json({message:"Password updation failed"})
    }

    return res.status(200).json({message:"password updation successful",updatedPass})


}

const updateUserDetails =async(req,res)=>{ //not cmpleted and not functional yet just made for the reference
    
    const {firstName,lastName,DOB,gender,address} = req.body

    console.log(firstName,lastName,DOB,gender,address);

    if(!req.client){
        return res.status(400).json({message:"Only loggedIn users are allowed"})
    }

    const details = await clientDetails.findByIdAndUpdate(
        req.client._id,
        {
            $set:{
                firstName,
                lastName,
                DOB,
                gender,
                address
            }
        },
        {new:true}

    )

    if(!details){
        return res.status(400).json({message:"unable to update in db"})
    }

    return res.status(200).json({message:"updates have been made",details})

}

const getAllProducts = async(req,res)=>{
    try {
        const page = parseInt(req.query.page) || 1;
        const limit =  39;
        const skip = (page - 1) * limit;

        // Get total count for pagination info
        const totalProducts = await Product.countDocuments();
        
        // Get products with pagination
        const prods = await Product.find()
            .sort({createdAt: -1})
            .skip(skip)
            .limit(limit);

        if(!prods){
            return res.status(400).json({message:"No products available"})
        }

        

        // Calculate pagination info
        const totalPages = Math.ceil(totalProducts / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        console.log(`Page ${page} of ${totalPages}, showing ${prods.length} products`);
        
        return res.status(200).json({
            message: "Products fetched successfully",
            prods,
            pagination: {
                currentPage: page,
                totalPages,
                totalProducts,
                hasNextPage,
                hasPrevPage,
                limit
            }
        });

    } catch (error) {
        console.error("Error fetching products:", error);
        return res.status(500).json({message: "Server error while fetching products"});
    }
}


const getAllProds = async(req,res)=>{
    try {
        // Get all products
        const prods = await Product.find()
            .sort({createdAt: -1});

        if(!prods || prods.length === 0){
            return res.status(400).json({message:"No products available"})
        }

        return res.status(200).json({
            message: "Products fetched successfully",
            prods
        });

    } catch (error) {
        console.error("Error fetching products:", error);
        return res.status(500).json({message: "Server error while fetching products"});
    }
}



const getValuePacks = async (req, res) => {
    try {
        const { category } = req.body;

        let query = {};

        if (category) {
            query.category = category;
        }

        const prods = await Product.find(query).sort({ createdAt: -1 });

        if (!prods || prods.length === 0) {
            return res.status(404).json({ message: "No products found for the selected category" });
        }

        return res.status(200).json({
            message: "Products fetched successfully",
            prods
        });

    } catch (error) {
        console.error("Error fetching products:", error);
        return res.status(500).json({ message: "Server error while fetching products" });
    }
};




const getUserbyId = async(req,res)=>{

    const { userId } = req.body

    const user = await Client.findById({_id:userId})

    if(!user){
        return res.status(400).json({message:"Unable to get user"})
    }

    return res.status(200).json({message:"USER fetcehd",user})


}

// Debug endpoint to check user cookies
const debugUserCookies = async(req,res) => {
    console.log("All cookies:", req.cookies)
    console.log("Access token cookie:", req.cookies.clientAccessToken)
    console.log("Refresh token cookie:", req.cookies.clientRefreshToken)
    
    return res.status(200).json({
        message: "Cookie debug info",
        allCookies: req.cookies,
        hasAccessToken: !!req.cookies.clientAccessToken,
        hasRefreshToken: !!req.cookies.clientRefreshToken,
        userAgent: req.headers['user-agent'],
        origin: req.headers.origin
    })
}

export {
    registerUser,
    userLogin,
    userLogout,
    getCurrentUser,
    forgotUserPassword,
    updateUserDetails,
    resetPassword,
    verifyOTPAndCompleteRegistration,
    getAllProducts,
    resendRegistrationOTP,
    getUserbyId,
    debugUserCookies,
    getAllProds,
    getValuePacks,
    verifyMobileOTPAndCompleteRegistration,
    registerUserMobile
}