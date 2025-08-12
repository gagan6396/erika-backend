import mongoose,{Schema} from "mongoose";


const reviewSchema = new Schema({
    id:{
        type:Schema.Types.ObjectId,
        ref:"Client"
    },
    productId:{
        type:Schema.Types.ObjectId,
        ref:"Product"
    },
    name:{
        type:String,
        required:true
    },
    rating:{
        type:Number,
        required:true
    },
    review:{
        type:String,
        required:true
    }


},{timestamps:true})


export const Review = mongoose.model("Review",reviewSchema)

