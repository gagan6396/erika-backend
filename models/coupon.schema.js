import mongoose,{Schema} from "mongoose";


const couponSchema = new Schema({

    coupon_name:{
        type:String,
        required:true
    },
    coupon_code:{
        type:String,
        required:true
    },
    discount:{
        type:Number,
        required:true
    },
    expiry_date:{
        type:Date,
        required:true
    },
    user_limit:{
        type:Number,
        required:true
    },
    count:{
        type:Number,
        default:0
    }



},{timestamps:true})



export const Coupon = mongoose.model("Coupon", couponSchema)