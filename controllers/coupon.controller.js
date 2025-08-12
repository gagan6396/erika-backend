import { Coupon } from "../models/coupon.schema.js";
import { Client } from "../models/client.schema.js";


const createCoupon  = async(req,res)=>{

    const {coupon_name,coupon_code,discount,expiry_date,user_limit,count} = req.body

    console.log("INSIDE THIS", discount);
    

    if(!coupon_name || !coupon_code || !expiry_date || !user_limit){
        return res.status(400).json({message:"Fields cannot be empty"})
    }

    const coupon = await Coupon.create({
        coupon_name,
        coupon_code,
        expiry_date,
        discount,
        user_limit
    })

    if(!coupon){
        return res.status(400).json({message:"Unable to create a coupon"})
    }

    return res.status(200).json({message:"Coupon created successfully",coupon})

}

const updateCoupon = async(req,res)=>{

    const {coupon_name,coupon_code,expiry_date,user_limit,_id} = req.body

    if(!coupon_name || !coupon_code || !expiry_date || !user_limit){
        return res.status(400).json({message:"Fields cannot be empty"})
    }

    const updatedCoupon = await Coupon.findByIdAndUpdate(_id,{
        $set:{
            coupon_name,
            coupon_code,
            expiry_date,
            user_limit
        }, 
    },
    {
        new :true
    }

)

if(!updatedCoupon){
    return res.status(400).json({message:"Unable to update coupon"})
}

return res.status(200).json({messsage:"Coupon Updated successfulyy",updateCoupon})

}

const deletedCoupon = async(req,res)=>{
    const {_id} = req.body

    if(!_id){
        return res.status(400).json({message:"Unable to get id"})
    }

    const coupon = await Coupon.findByIdAndDelete(_id)

    if(!coupon){
        return res.status(400).json({messasge:"Unable to delete coupon"})
    }

    return res.status(200).json({message:"Coupon deletion successful"})


}


const fetchCoupon = async(req,res)=>{

    const coupon = await Coupon.find()

    if(!coupon){
        return res.status(400).json({message:"Unable to find coupons"})
    }

    return res.status(200).json({message:"Coupon fetched successfulyy",coupon})


    


}



const usedCoupon = async(req,res)=>{

    const {_id} = req.client
    const {referrer} = req.body

    console.log("=== COUPON USAGE DEBUG ===");
    console.log("User ID:", _id);
    console.log("Coupon code:", referrer);

    const client = await Client.findById(_id)

    if(!client){
        return res.status(400).json({message:"User not loggedin"})
    }
    console.log("I AM CLIENTT  :: ",client);
    

    if(client){
        console.log("JUST CHECKINGGGGGGGG :: ",referrer);
        
       const checkExist = await client.usedCoupons.includes(referrer)
       console.log("True or false :::: ",checkExist);
       
       if(checkExist){
        return res.status(400).json({message:"Coupon has already been used"})
       }
    }

    const validCoupon = await Coupon.findOne({coupon_code:referrer})

    if(!validCoupon){
        return res.status(400).json({message:"Coupon is not valid"})
    }

    console.log("Valid coupon found:", validCoupon.coupon_name);
    console.log("Current usage count:", validCoupon.count);
    console.log("Usage limit:", validCoupon.user_limit);

    // Check if coupon has expired
    const currentDate = new Date()
    if(validCoupon.expiry_date < currentDate){
        return res.status(400).json({message:"Coupon has expired"})
    }

    // Check if coupon usage limit has been reached
    if(validCoupon.count >= validCoupon.user_limit){
        return res.status(400).json({message:"Coupon usage limit has been reached"})
    }

    // Note: Count is NOT incremented here - it will be incremented only when payment is successful
    // This prevents double-counting when coupon is applied and then payment is processed
    console.log("Coupon validation successful - ready for payment");

    return res.status(200).json({message:"Your coupon is applied",validCoupon})

}

const resetCouponUsage = async(req,res)=>{
    const {_id} = req.body

    if(!_id){
        return res.status(400).json({message:"Unable to get id"})
    }

    const coupon = await Coupon.findByIdAndUpdate(_id, {
        $set: { count: 0 }
    }, { new: true })

    if(!coupon){
        return res.status(400).json({message:"Unable to reset coupon usage"})
    }

    return res.status(200).json({message:"Coupon usage reset successfully", coupon})
}


export {
    createCoupon,
    deletedCoupon,
    updateCoupon,
    fetchCoupon,
    usedCoupon,
    resetCouponUsage
}