import { User } from "../models/admin.schema.js";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer';
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { Banner } from "../models/banner.schema.js";
import {v2 as cloudinary} from "cloudinary"
import { Contact } from "../models/contact.schema.js";
import { getAdminLoginCookieOptions, getAdminLogoutCookieOptions } from "../utils/cookieUtils.js";



const generateAccessandRefreshToken=async (userId)=>{

    const user= await User.findById(userId)
    const accessToken=user.generateAccessToken()
    const refreshToken=user.generateRefreshToken()

    user.refreshToken=refreshToken
    await user.save({validateBeforeSave:false})

    

    return {accessToken,refreshToken}
}



const registerAdmin=async(req,res)=>{

    const {email,password}=req.body
    console.log(email,password);
    

    if(!email || !password)
    {
        return res.status(400).json({message:"Email or password cannot be empty"})
    }

    const admin= await User.findOne({email})

    if(admin){
        return res.status(401).json({message:"User already exists",})
    }

    const pass= await bcrypt.hash(password,10)


    const user= await User.create({
        email,
        password:pass,
    })

    if(!user){
        return res.status(400).json({message:"Unable to create user"})
    }

    return res.status(200).json({message:"Admin has been registered",data:user})
}

const adminLogin=async(req,res)=>{

    const {email,password} = req.body
    if(!email || !password)
        {
            return res.status(400).json({message:"Email or password cannot be empty"})
        }
    const user= await User.findOne({email})

    if(!user){
        return res.status(400).json({message:"Admin does not exist"})
    }


    const files= req.files
    console.log(" params ",files)

    const pass=await bcrypt.compare(password,user.password)
    console.log(user.password,pass);

    if(!pass)
    {
        return res.status(400).json({message:"Wrong Password"})
    }

    const userId= user._id;
    const {accessToken,refreshToken}=await generateAccessandRefreshToken(userId)

    const loggedInUser=await User.findById(user._id).select("-password -refreshToken")
    console.log(loggedInUser);
    
    const options = getAdminLoginCookieOptions();

    return res.status(200).cookie("adminAccessToken",accessToken,options).cookie("adminRefreshToken",refreshToken,options).json({message:"User Fetched successfully",data:loggedInUser})



}

const adminLogout=async(req,res)=>{
    try {
        // Get user ID from the authenticated request
        const userId = req.user?._id
        
        if (!userId) {
            return res.status(401).json({message: "User not authenticated"})
        }

        // Clear refresh token from database
        await User.findByIdAndUpdate(
            userId,
            {
                $unset: {
                    refreshToken: 1
                }
            },
            {new: true}
        )

        // Get current cookies for debugging
        console.log("Current cookies before logout:", req.cookies)
        
        // Try multiple cookie clearing approaches
        const approaches = [
            // Approach 1: Use utility function
            getAdminLogoutCookieOptions(),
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
        approaches.forEach((options, index) => {
            console.log(`Trying approach ${index + 1}:`, options)
            res.clearCookie("adminAccessToken", options)
            res.clearCookie("adminRefreshToken", options)
        })

        // Also try setting cookies to empty values
        res.cookie("adminAccessToken", "", { 
            httpOnly: true, 
            secure: false, 
            path: '/', 
            expires: new Date(0) 
        })
        res.cookie("adminRefreshToken", "", { 
            httpOnly: true, 
            secure: false, 
            path: '/', 
            expires: new Date(0) 
        })

        return res.status(200).json({
            message: "Admin has been logged out successfully", 
            success: true,
            cookiesCleared: true,
            approachesUsed: approaches.length
        })
    } catch (error) {
        console.error("Logout error:", error)
        return res.status(500).json({message: "Error during logout", error: error.message})
    }
}


const forgotPassword=async(req,res)=>{

    const {email}=req.body
    

    const user= await User.findOne({email})

    if(!user){
        return res.status(400).json({message:"User does not exists"})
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
    await user.save({validateBeforeSave:false})
    

    const transporter = nodemailer.createTransport({
        service: 'gmail', // or 'hotmail', etc.
        auth: {
          user: "gagandhyani17@gmail.com", // your email
          pass: process.env.EMAIL_KEY  // your app password
        }
      });
  
      // 2. Email options
      const mailOptions = {
        from: '"My App" gagandhyani17@.com', // sender address
        to: `${email}`,            // receiver
        subject: 'Test Email ✔️',
        text: 'Hello from Node.js!',
        html: `
        <a 
          href="http://localhost:5173/resetpassword?id=${resetToken}" 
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

      return res.status(200).json({message:"Email has been sent",data:info})
      

}

const updateAdminPassword=async(req,res)=>{
    const {password,confirmPassword,token} = req.body

    // const {} = req.params

    if(!password || !confirmPassword){
        return res.status(401).json({message:"Fields cannot be empty"})
    }

    if(password !=confirmPassword){
        return res.status(200).json({message:"Passwords does not match"})
    }

    console.log(token);
    
    const userid=  jwt.verify(token,"resetTokenSecret")
    console.log(userid);
    
    
        if(token!=user.resetToken){
            return res.status(200).json({message:"Unidentified User"})
        }

    const user= await User.findByIdAndUpdate(userid,
        {
            $unset:{
                refreshToken:1
            }
        },
        {new:true}
    )
    // console.log(user);
    

    const pass = await bcrypt.hash(confirmPassword,10)

    const updatedPass = await User.findByIdAndUpdate(
        userid,
        {
            password:pass,
            $unset:{
                resetToken:1
            },
        },
        {new:true}
    )

    if(!updatedPass){
        return res.status(400).json({message:"Unable to change password"})
    }

    return res.status(200).json({message:"Password changed successfully",user})


}

const uploadBanner=async(req,res)=>{
    if (!req.files) {
        return res.status(400).json({ message: 'No file uploaded' });
      }
  
      // File info available at req.file
    //   console.log(req.files.banner[0]);
      
      const { filename, path, mimetype, size } = req.files.banner[0];
      const bannerPath= req.files.banner[0].path
      console.log(bannerPath);
      

      const resp = await uploadOnCloudinary(bannerPath)
      console.log(resp);


      const bannerdb = await Banner.findOneAndUpdate(
        {},
        {
            $push:{
                url:resp.secure_url
            }
        },
        {
            upsert:true,
            new:true
        }

      )

      console.log("HERERERE",bannerdb);
      
      


      console.log(size);
      
  
      res.status(200).json({
        message: 'Image uploaded successfully',
        filename,
        resp,
        bannerdb,
        mimetype,
        size,
      });

      
      
      
    }
    const getBanners=async(req,res)=>{
    
        const banners= await Banner.findOne()
    
        if(!banners){
            return res.status(400).json({message:"Banners does not exist"})
        }
    
        return res.status(200).json({message:"Banner urls fetched",data:banners.url})

}

const deleteBanner=async(req,res)=>{

    const {url}= req.body

    const update = await Banner.findOneAndUpdate(
        {},
        {
            $pull:{ url:url}
        },
        { new:true}
    )

    if(!update){
        return res.status(404).json({ message: "Document not found" });
    }

    const publicId = url.split('/').slice(-1)[0].split('.')[0];

    cloudinary.uploader.destroy(publicId)

    return res.status(200).json({message:"Deletion success",update})

}

const getAdminDetails=async(req,res)=>{

    if(!req.user?._id){
        return res.status(400).json({message:"User not loggedIn"})
    }

    return res.status(400).json({message:"Admin fetched successfully",user:req.user})

}

// Debug endpoint to check cookies
const debugCookies = async(req,res) => {
    console.log("All cookies:", req.cookies)
    console.log("Access token cookie:", req.cookies.adminAccessToken)
    console.log("Refresh token cookie:", req.cookies.adminRefreshToken)
    
    return res.status(200).json({
        message: "Cookie debug info",
        allCookies: req.cookies,
        hasAccessToken: !!req.cookies.adminAccessToken,
        hasRefreshToken: !!req.cookies.adminRefreshToken,
        userAgent: req.headers['user-agent'],
        origin: req.headers.origin
    })
}

const contactFormData = async(req,res)=>{
    const {email,message,name} = req.body

    if(!email || !message || !name){
        return res.status(400).json({message:"Fields cannot be emty"})
    }

    const contact = await Contact.create({
        email,
        name,
        message
    })

    const transporter = nodemailer.createTransport({
        service: 'gmail', // or 'hotmail', etc.
        auth: {
          user: "gagandhyani17@gmail.com", // your email
          pass: process.env.EMAIL_KEY  // your app password
        }
      });
  
      // 2. Email options
      const mailOptions = {
        from: 'Erika',
        to: 'dhyanigagan@gmail.com',
        subject: 'New Contact Form Submission',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <div style="text-align: center; margin-bottom: 30px;">
                        
                        <h2 style="color: #a75ea7; margin: 0;">New Contact Message</h2>
                        <p style="color: #666; margin: 10px 0 0 0;">Someone reached out through your website</p>
                    </div>
                    
                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <div style="margin-bottom: 15px;">
                            <p style="margin: 0 0 5px 0; color: #666; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Name</p>
                            <p style="margin: 0; color: #333; font-size: 16px; font-weight: bold;">${name}</p>
                        </div>
                        
                        <div style="margin-bottom: 15px;">
                            <p style="margin: 0 0 5px 0; color: #666; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Email</p>
                            <p style="margin: 0; color: #a75ea7; font-size: 16px; font-weight: bold;">${email}</p>
                        </div>
                        
                        <div>
                            <p style="margin: 0 0 10px 0; color: #666; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Message</p>
                            <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #a75ea7;">
                                <p style="margin: 0; color: #333; line-height: 1.6; font-size: 15px;">${message}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div style="margin: 25px 0; padding: 15px; background-color: #e8f5e8; border: 1px solid #c3e6c3; border-radius: 5px;">
                        <p style="margin: 0; color: #2d5016; font-size: 14px;">
                            <strong>📩 Action Required:</strong> Please respond to this inquiry as soon as possible to maintain good customer service.
                        </p>
                    </div>
                    
                    <div style="text-align: center; margin: 25px 0;">
                        <p style="color: #666; margin: 0;">This message was sent through your website contact form.</p>
                        <p style="color: #666; margin: 10px 0 0 0;">Reply directly to <strong>${email}</strong> to respond to the customer.</p>
                    </div>
                    
                    <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
                        <p style="color: #999; font-size: 12px; text-align: center; margin: 0;">
                            This message was automatically generated from your website contact form.<br>
                            Erika Henna Herbal - Customer Support System
                        </p>
                    </div>
                </div>
            </div>
        `
    };

      const info = await transporter.sendMail(mailOptions);


      console.log(info);

     

    if(!contact){
        return res.status(400).json({message:"Unable to create entry to db"})
    }

    return res.status(200).json({message:"Message sent successfully",contact})





}




export {
    registerAdmin,
    adminLogin,
    adminLogout,
    forgotPassword,
    updateAdminPassword,
    uploadBanner,
    getBanners,
    deleteBanner,
    getAdminDetails,
    debugCookies,
    contactFormData
}