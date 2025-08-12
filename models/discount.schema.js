import mongoose,{Schema} from "mongoose";


const discountSchema = new Schema({

    referrerDiscount:{
        type:Number,
        default:10
    },
    validity:{
        type:Date,
        required:true
    }
    


},{timestamps:true})


export const Discount = mongoose.model("Discount",discountSchema)