import mongoose,{Schema} from "mongoose";
import jwt from 'jsonwebtoken'


const userSchema=new Schema({
    email:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    username:{
        type:String,
        requied:true
    },
    refreshToken:{
        type:String,
    },
    resetToken:{
        type:String,
        unique:true
    }
},{
    timestamps:true
})

userSchema.methods.generateAccessToken = function(){
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username,
            fullName: this.fullName
        },
        "admin", //should be in .env secret
        {
            expiresIn: "1h"
        }
    )
}


userSchema.methods.generateRefreshToken = function(){
    return jwt.sign(
        {
            _id: this._id,
            
        },
        "admin",
        {
            expiresIn: "1d"
        }
    )
}




export const User= mongoose.model("User",userSchema)