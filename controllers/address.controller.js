import { Address } from "../models/address.schema.js";
import mongoose from "mongoose";


const addAddress=async(req,res)=>{

    const {state,country,city,zip,landmark,addressLine1,addressLine2,mobile_no} =req.body

    const userId = req.client._id
    console.log(userId);
    
    

    let user = await Address.findOne({userId}) 
    if(!user){
         user = new Address({userId,address:[]})

    }
   

    if (!Array.isArray(user.address)) {
        user.address = [];
      }

    if(user.address?.length>=3){
        return res.status(400).json({message:"You cannot add more than three addresss"})
    }
    
       user.address.push({
            state,
            city,
            zip,
            landmark,
            addressLine1,
            addressLine2,
            country,
            mobile_no
        })

        const savedAdd =await user.save({validateBeforeSave:false})
    

    // const newAddress = await Address.create({
    //     state,
    //     city,
    //     zip,
    //     landmark,
    //     addressLine1,
    //     addressLine2,
    //     country
    // })



    return res.status(200).json({message:"Address has been added", savedAdd})

}

const deletAddress = async(req,res)=>{

    const userId = req.client._id
    const {addressId} = req.body
    console.log(addressId);
    
    
    const user = await Address.findOne({userId})

    if(!user){
        return res.status(400).json({message:"User not loggedIn"})
    }

    
    if (!mongoose.Types.ObjectId.isValid(addressId)) {
        return res.status(400).json({ message: "Invalid address ID" });
      }

    const delAdd =await Address.findOneAndUpdate(
        {userId},
        {
            $pull:{
                address:{
                    _id:addressId
                }
            }
        },
        {new:true}
    )

    console.log("DELLLLLL",delAdd);
    

    if(!delAdd){
        return res.status(400).json({message:"Unable to delete address"})
    }

    return res.status(200).json({message:"Address has been deleted",delAdd})


}

const updateAddress = async(req,res)=>{
    const userId = req.client._id
    const {addressId,addressLine1,addressLine2,landmark,city,state,zip} = req.body
    console.log("hellojdubasd",addressId,addressLine1,addressLine2,landmark,city,state,zip);
    

    const user = await Address.findOne({userId})

    if(!user){
        return res.status(400).json({message:"Unable to get to the user"})
    }

    const updated = await Address.findOneAndUpdate(
        {"userId":userId,"address._id":addressId},
        {
            $set:{
                "address.$.addressLine1": addressLine1,
                "address.$.addressLine2": addressLine2,
                "address.$.landmark": landmark,
                "address.$.city": city,
                "address.$.state": state,
                "address.$.zip": zip
            }
        },
        {new:true}
    )

    console.log(updated);
    
    if(!updated){
        return res.status(400).json({message:"Unable to update address"})
    }

    return res.status(200).json({message:"Address has been updated",updated})

}

const getAllAddress = async(req,res)=>{
    const userId = req.client._id
    
    const user = await Address.findOne({userId})

    if(!user){
        return res.status(400).json({message:"unable to get to user or user not loggedIn"})
    }

    return res.status(200).json({message:"Addresses fetched",address:user.address})
}





export {
    addAddress,
    deletAddress,
    updateAddress,
    getAllAddress
}