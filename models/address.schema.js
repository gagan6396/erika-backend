import { Schema } from "mongoose";
import mongoose from "mongoose";

const addressSchema= new Schema({

    userId:{
        type:Schema.Types.ObjectId,
        ref:"Client"
    },
   address:{
    type:[
        {
            state:{
                type:String,
                required:true
            },
            city:{
                type:String,
                required:true
            },
            zip:{
                type:Number,
                required:true
            },
            landmark:{
                type:String
            },
            addressLine1:{
                type:String,
                required:true
            },
            addressLine2:{
                type:String,
                required:true
            },
            country:{
                type:String,
                default:['India']
                
            },
            mobile_no:{
                type:Number,
                required:true
            }
        }
    ]
   }

},{timestamps:true})

export const Address = mongoose.model("Address",addressSchema)