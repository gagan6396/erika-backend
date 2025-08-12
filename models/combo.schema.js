import {  Schema } from "mongoose";
import mongoose from "mongoose";
import { Product } from "./product.schema.js";


const comboSchema = new Schema({
    title:{
        type:String,
        requried:true
    },
    description:{
        type:String,
        required:true
    },
    products: [
        {
          type: String,
          required:true
        }
      ],
      brand:{
        type:String,
        required:true
      },
      quantity:{
        type:Number,
        required:true
      },
    price:{
        type:Number,
        required:true
    },
 
    images:{
        type:['String'],
        required:true
    },
    tags:[{
        type:String,
        required:true
    }]
},
    {
        timestamps:true
    })


export const Combo = mongoose.model("Combo",comboSchema)


