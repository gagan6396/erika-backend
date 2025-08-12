import mongoose,{Schema} from "mongoose";



const clientDetailSchema= new Schema({

    user:{
        type:Schema.Types.ObjectId,
        ref:"Client"
    },

    firstName:{
        type:String,
        required:true
    },
    lastName:{
        type:String,
        required:true
    },
    address:{
        type:['String'],
        required:true
    },
    gender:{
        type:String,
        required:true
    },
    DOB:{
        type:Date,
        required:true
    },
    





},{timestamps:true})


export const clientDetails =  mongoose.model("clientDetails",clientDetailSchema)