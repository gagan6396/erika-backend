import mongoose,{Schema} from "mongoose";
import jwt from 'jsonwebtoken'  
import crypto from 'crypto'; // ✅ ES Module style



const clientSchema= new Schema({
    email:{
        type:String,
        required:true
    },
    firstname:{
        type:String,
        required:true,
        
    },
    lastname:{
        type:String,
    },
    password:{
        type:String,
        required:true
    },
    address:{
        type:Schema.Types.ObjectId,
        ref:"Address"
    },
    mobile_no:{
        type:Number,
        required:true,
        unique:true
    },

    clientRefreshToken:{
        type:String
    },

    resetToken:{
        type:String
    },
    referralCode:{
        type:String,
        unique:true
    },
    referrer:{
        type:String
    },
    status:{
        type:Number,
        default:0
    },
    usedCoupons: [{ type: String }],
    otpCode: String,
    otpExpiry: Date,
    isVerified: { type: Boolean, default: false }
    
},{timestamps:true})



clientSchema.methods.generateAccessToken = function(){
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            
        },
        "user", //should be in .env secret
        {
            expiresIn: "1d"
        }
    )
}


clientSchema.methods.generateRefreshToken = function(){
    return jwt.sign(
        {
            _id: this._id,
            
        },
        "userRef",
        {
            expiresIn: "1d"
        }
    )
}

clientSchema.pre('save', async function (next) {
    if (this.isNew && !this.referralCode) {
      let code, exists;
      do {
        const random = crypto.randomBytes(3).toString('hex').toUpperCase();
        const prefix = this.firstname?.slice(0, 3).toUpperCase() || 'REF';
        code = `${prefix}-${random}`;
  
        exists = await this.constructor.findOne({ referralCode: code });
      } while (exists);
  
      this.referralCode = code;
    }
  
    next();
  });


export const Client= mongoose.model("Client",clientSchema)
