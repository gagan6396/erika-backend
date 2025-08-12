import { Category } from "../models/category.schema.js";
import {v2 as cloudinary} from 'cloudinary'
import fs from 'fs'

const addCategory=async(req,res)=>{

    const {title,description} = req.body
    const {catImg} = req.files
    const uploadedImgs=[]
    console.log(title,description);
    

    if(!title || !description || !catImg){
        return res.status(400).json({message:"Fields cannot be empty"})
    }



    const imgPath = req.files.catImg[0].path

    for(const file of req.files.catImg){
        const filePath = file.path
         const imgs= await cloudinary.uploader.upload(filePath,{
             folder:'categories'
            })

            uploadedImgs.push(imgs.secure_url)
            console.log("HERE IS THE ALL IMGS",uploadedImgs);
    
            
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
              } else {
                console.warn("File not found, skipping delete:", filePath);
              }
        }



    const cat = await Category.create({
        title,
        description,
        images:uploadedImgs
    })

    if(!cat){
        return res.status(400).json({message:"Unable to create a category"})
    }

    return res.status(200).json({message:"Category created successfully",cat})


}


const getAllCategories=async(req,res)=>{

    const resp=await Category.find()

    if(!resp){
        return res.status(400).json({message:"Category does not exist"})
    }
    if(resp.length==0){
        return res.status(204).json({message:"Categories does not exists"})
    }

    return res.status(200).json({message:"Categories fetched",resp})

}

const deleteCategory=async(req,res)=>{
    const {catId}=req.body
    console.log(catId);
    

    const cdel = await Category.findById(catId)

    await Promise.all(
        cdel.images.map((url) => {
          const uploadIndex = url.indexOf('/upload/');
          const publicIdWithExt = url.slice(uploadIndex + 8); // skips "/upload/"
          
          // Remove version and extension
          const parts = publicIdWithExt.split('/');
          if (parts[0].startsWith('v')) {
            parts.shift(); // remove "v123456"
          }
          const fullPath = parts.join('/');
          const publicId = fullPath.substring(0, fullPath.lastIndexOf('.'));
      
          console.log("Deleting image with public_id:", publicId);
      
          return cloudinary.uploader.destroy(publicId);
        })
      );

      const delCat = await Category.findByIdAndDelete(catId)


    if(!delCat){
        return res.status(400).json({message:"Unable to delete category"})
    }



    return res.status(200).json({message:"Category has been deleted"})

}

const editCategory = async(req,res)=>{
    try {
        const {title,description,_id}=req.body
        // console.log(_id);
        


    
        // if(!title || !description || !brand || !stock || !price || !selling_price ||!sku_id || !_id){
        //     return res.status(400).json({message:"Fields cannot be empty"})
        // }
    
        if(!_id){
            return res.status(400).json({message:"Id is required(not sku_id but mongo id)"})
        }
    
        const updateData = {
            title,
            description,
          };


          console.log(updateData);
          
     

        const catImg = req.files?.catImg || [];
        const uploadedImgs = [];

       
        if (catImg.length > 0) {
            for (const file of catImg) {
              const result = await cloudinary.uploader.upload(file.path, {
                folder: "categories"
              });
              uploadedImgs.push(result.secure_url);
      
              // Clean up local file
              if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            }
      
            // Only update images if new ones are uploaded
            updateData.images = uploadedImgs;
          }

          console.log("HERE");
          
          const updatedCategory = await Category.findByIdAndUpdate(_id, updateData, { new: true })

          console.log("HERERE ", updatedCategory);
          

          if(!updatedCategory){
            return res.status(400).json({message:"No category with that id"})
          }
    

    
        return res.status(200).json({message:"category updated successfully",updatedCategory})
    } catch (error) {
        return res.status(404).json({message:"Something is not workin ERR::",error})
    }

}


export {
    addCategory,
    getAllCategories,
    deleteCategory,
    editCategory
}