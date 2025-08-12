import { Discount } from "../models/discount.schema.js";
import { Client } from "../models/client.schema.js";

const createDiscount = async(req,res)=>{

    const {referrerDiscount,validity} = req.body
    console.log(referrerDiscount,validity);
    

    if(!referrerDiscount){
        return res.status(400).json({message:"Fields cannot be empty"})
    }

    const resp = await Discount.create({
        referrerDiscount,
        validity
    })

    if(!resp){
        return res.status(400).json({message:"Unable to give discount"})
    }

    return res.status(200).json({message:"Discount added successfully",resp})
}

const updateDiscount = async(req,res)=>{

    const {_id,referrerDiscount,validity} =req.body

    if(!_id){
        return res.status(400).json({message:"Unable to get id from the user"})
    }

    const disc = await Discount.findByIdAndUpdate(_id,
        {
            $set:{
                referrerDiscount,
                validity
            }
        },
        {new:true}
    )

    if(!disc){
        return res.status(400).json({message:"Unable to get discount"})
    }

    return res.status(200).json({message:"Discount updated successfully",disc})


}


const getDiscount = async (req,res)=>{

  
    const resp = await Discount.find()

    if(!resp){
        return res.status(400).json({message:"Unable to fetch discount"})
    }


    return res.status(200).json({message:"Discount has been fetched",resp})

}

const deleteDiscount = async(req,res)=>{

    const {_id} = req.body

    const del = await Discount.findByIdAndDelete(_id)

    if(!del){
        return res.status(400).json({message:"Unable to delete discount"})
    }

    return res.status(200).json({message:"Discount has been deleted, Details :: ",del})

}



export {
    createDiscount,
    updateDiscount,
    getDiscount,
    deleteDiscount
}