import { Client } from "../models/client.schema.js";
import { Discount } from "../models/discount.schema.js";


const checkValidCoupon = async(req,res)=>{

    const {referrer} = req.body
    const {_id} = req.client

    const valid = await Client.find({
        _id: _id,
       
      });
      console.log(referrer);
      console.log("Status Here :: ",valid);
         

    if(!valid && !valid[0].referrer){
        return res.status(400).json({message:"Invalid coupon or user"})
    }

    if(valid[0].status == 1){
        return res.status(400).json({message:"Coupon is expired"})
    }

    if(valid.status != 1 && valid[0].referrer===referrer){
        
        const dis = await Discount.find()
        if(!dis){
            return res.status(400).json({message:"No discount availible"})
        }

        return res.status(200).json({message:"Discount has been given",dis})

        
    }else{
        return res.status(400).json({message:"Referral code is wrong"})
    }


}






export {
    checkValidCoupon
}

