import { Product } from "../models/product.schema.js";
import {v2 as cloudinary} from 'cloudinary'
import { log } from "console";
import fs from 'fs'

const addProduct = async (req, res) => {
    try {
        const { title, description, brand, variants, sku_id, category, tags, benefits, howToUse, features, manufacturerInfo,usp } = req.body;
        
        // Validation
        if (!title || !description || !brand || !category || !sku_id) {
            return res.status(400).json({ message: "All required fields must be provided" });
        }

        if (!req.files || req.files.prodImg.length === 0) {
            return res.status(400).json({ message: "At least one product image is required" });
        }

        // Parse variants if sent as string (FormData)
        let parsedVariants = variants;
        if (typeof variants === 'string') {
            parsedVariants = JSON.parse(variants);
        }

        if (!parsedVariants || parsedVariants.length === 0) {
            return res.status(400).json({ message: "At least one variant is required" });
        }

        // Upload images to Cloudinary
        const prodImgs = req.files.prodImg;
        const uploadedImgs = [];

        for (const img of prodImgs) {
            const result = await cloudinary.uploader.upload(img.path, {
                folder: "products",
                width: 500,
                crop: "scale"
            });
            uploadedImgs.push(result.secure_url);
        }

        // Parse arrays if sent as strings
        let parsedTags = tags;
        let parsedBenefits = benefits;
        let parsedHowToUse = howToUse;
        let parsedFeatures = features;
        let parsedusp = usp

        if (typeof tags === 'string') {
            parsedTags = tags.split(',').map(item => item.trim()).filter(item => item);
        }
        if (typeof benefits === 'string') {
            parsedBenefits = benefits.split(',').map(item => item.trim()).filter(item => item);
        }
        if (typeof howToUse === 'string') {
            parsedHowToUse = howToUse.split(',').map(item => item.trim()).filter(item => item);
        }
        if (typeof features === 'string') {
            parsedFeatures = features.split(',').map(item => item.trim()).filter(item => item);
        }
        if (typeof usp === 'string') {
            parsedusp = features.split(',').map(item => item.trim()).filter(item => item);
        }

        // Create product
        const product = new Product({
            title,
            description,
            brand,
            category,
            sku_id,
            images: uploadedImgs,
            variants: parsedVariants,
            tags: parsedTags || [],
            benefits: parsedBenefits || [],
            howToUse: parsedHowToUse || [],
            features: parsedFeatures || [],
            manufacturerInfo: manufacturerInfo || "Erika Industries Ltd.\nProviding reliable products since 1992\nMade in India\nISO Certified",
            usp
        });

        await product.save();

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            product
        });

    } catch (error) {
        console.error("Error adding product:", error);
        res.status(500).json({ message: "Error adding product", error: error.message });
    }
};

const getAllProducts=async(req,res)=>{
    const prods= await Product.find()
    console.log(prods);
    
    
    if(!prods){
        return res.status(400).json({message:"Unable to fetch"})
    }

    console.log(prods);

    return res.status(200).json({message:"Products fetched",prods})
    

}

const getLimitedProducts = async(req,res)=>{
  const prods = await Product.find().sort({ createdAt: -1 }).limit(4);
    
  if(!prods){
      return res.status(400).json({message:"Unable to fetch"})
  }

  console.log(prods);

  return res.status(200).json({message:"Products fetched",prods})
  

}

const deleteProduct = async(req,res)=>{
    const {prodId} = req.body

    if(!prodId){
        return res.status(400).json({message:"Product id is needed for deletion"})
    }

    const cdel=await Product.findById(prodId)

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
      
    
    const pd= await Product.findByIdAndDelete(prodId)

    if(!pd){
        return res.status(400).json({message:"Wrong or invalid product id"})
    }

    return res.status(200).json({message:"Product deletion successful"})

    
    // const update = await Banner.findOneAndUpdate(
    //     {},
    //     {
    //         $pull:{ url:url}
    //     },
    //     { new:true}
    // )

    // if(!update){
    //     return res.status(404).json({ message: "Document not found" });
    // }

    // 

    // 

    // return res.status(200).json({message:"Deletion success",update})

}


const editProduct = async (req, res) => {
  try {
      let { title, description, brand, variants, sku_id, _id, category, tags, benefits, howToUse, features, manufacturerInfo,usp,shortDescription,shortDescription2,color} = req.body;

      console.log("THE DATA IS :: ",req.files);
      
      
      // Parse variants if sent as string (FormData)
      if (typeof variants === 'string') {
        variants = JSON.parse(variants);
      }
      
      // Validation
      if (!_id) {
          return res.status(400).json({ message: "ID is required (MongoDB ObjectId)" });
      }

      if (!title || !description || !brand || !category) {
          return res.status(400).json({ message: "Required fields cannot be empty" });
      }

      // Validate variants
      if (!variants || !Array.isArray(variants) || variants.length === 0) {
          return res.status(400).json({ message: "At least one variant is required" });
      }

      // Validate each variant
      for (const variant of variants) {
          if (!variant.weight || !variant.price || !variant.selling_price || variant.stock === undefined) {
              return res.status(400).json({ message: "All variant fields are required" });
          }
      }

      // Prepare update data
      const updateData = {
          title,
          description,
          brand,
          category,
          sku_id,
          shortDescription,
          shortDescription2,
          color,
          variants // Replace entire variants array
      };

      // Parse arrays if sent as strings
      if (tags !== undefined) {
        if (typeof tags === 'string') {
          updateData.tags = tags.split(',').map(item => item.trim()).filter(item => item);
        } else if (Array.isArray(tags)) {
          updateData.tags = tags;
        }
      }
      
      if (benefits !== undefined) {
        if (typeof benefits === 'string') {
          updateData.benefits = benefits.split(',').map(item => item.trim()).filter(item => item);
        } else {
          updateData.benefits = benefits;
        }
      }
      
      if (howToUse !== undefined) {
        if (typeof howToUse === 'string') {
          updateData.howToUse = howToUse.split(',').map(item => item.trim()).filter(item => item);
        } else {
          updateData.howToUse = howToUse;
        }
      }
      
      if (features !== undefined) {
        if (typeof features === 'string') {
          updateData.features = features.split(',').map(item => item.trim()).filter(item => item);
        } else {
          updateData.features = features;
        }
      }
      
      if (usp !== undefined) {
        if (typeof usp === 'string') {
          updateData.usp = usp.split(',').map(item => item.trim()).filter(item => item);
        } else {
          updateData.usp = usp;
        }
      }
      
      if (manufacturerInfo !== undefined) {
        updateData.manufacturerInfo = manufacturerInfo;
      }

      // Get current product for image deletion
      const currentProduct = await Product.findById(_id);
      if (!currentProduct) {
          return res.status(404).json({ message: "Product not found" });
      }

      // Handle product images upload
      const prodImgs = req.files?.prodImg || [];
      if (prodImgs.length > 0) {
          // Delete old product images from Cloudinary
          if (currentProduct.images && currentProduct.images.length > 0) {
            await Promise.all(
              currentProduct.images.map((url) => {
                const uploadIndex = url.indexOf('/upload/');
                const publicIdWithExt = url.slice(uploadIndex + 8);
                const parts = publicIdWithExt.split('/');
                if (parts[0].startsWith('v')) {
                  parts.shift();
                }
                const fullPath = parts.join('/');
                const publicId = fullPath.split('.')[0];
                return cloudinary.uploader.destroy(publicId);
              })
            );
          }

          // Upload new product images
          const uploadedProdImgs = [];
          for (const img of prodImgs) {
            const result = await cloudinary.uploader.upload(img.path, {
              folder: "products",
              width: 500,
              crop: "scale"
            });
            uploadedProdImgs.push(result.secure_url);
          }
          updateData.images = uploadedProdImgs;
      }

      // Handle howToUse images upload
      const howToImages = req.files?.howToImages || [];
      console.log("HOWWWWW::::: ", howToImages);
      
      if (howToImages.length > 0) {
          // Delete old howToUse images from Cloudinary
          if (currentProduct.howToImages && currentProduct.howToImages.length > 0) {
            await Promise.all(
              currentProduct.howToImages.map((url) => {
                const uploadIndex = url.indexOf('/upload/');
                const publicIdWithExt = url.slice(uploadIndex + 8);
                const parts = publicIdWithExt.split('/');
                if (parts[0].startsWith('v')) {
                  parts.shift();
                }
                const fullPath = parts.join('/');
                const publicId = fullPath.split('.')[0];
                return cloudinary.uploader.destroy(publicId);
              })
            );
          }

          // Upload new howToUse images
          const uploadedHowToUseImgs = [];
          for (const img of howToImages) {
            const result = await cloudinary.uploader.upload(img.path, {
              folder: "products/howToUse", // Different folder for organization
              width: 500,
              crop: "scale"
            });
            uploadedHowToUseImgs.push(result.secure_url);
          }
          // ✅ FIXED: Set to howToUseImages instead of images
          updateData.howToImages = uploadedHowToUseImgs;
      }

      const updatedProduct = await Product.findByIdAndUpdate(
          _id,
          updateData,
          { new: true, runValidators: true }
      );

      res.status(200).json({
          success: true,
          message: "Product updated successfully",
          product: updatedProduct
      });

  } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ message: "Error updating product", error: error.message });
  }
};


const updateProductStock = async (items) => {
  try {
    console.log("Updating stock for items:", items);
    
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        console.error(`Product not found: ${item.productId}`);
        throw new Error(`Product not found: ${item.productId}`);
      }

      console.log(`Processing product: ${product.title}, Item weight: ${item.weight}, Item quantity: ${item.quantity}`);

      // If product has variants, update the specific variant
      if (product.variants && product.variants.length > 0) {
        let variantToUpdate = null;
        
        if (item.weight) {
          // Try to find variant with matching weight
          // Handle both string and number formats
          const itemWeight = typeof item.weight === 'string' ? parseFloat(item.weight) : item.weight;
          variantToUpdate = product.variants.find(v => {
            const variantWeight = typeof v.weight === 'string' ? parseFloat(v.weight) : v.weight;
            return variantWeight === itemWeight;
          });
          console.log(`Looking for variant with weight ${itemWeight}, found:`, variantToUpdate);
        }
        
        // If no matching variant found by weight, use the first variant
        if (!variantToUpdate) {
          variantToUpdate = product.variants[0];
          console.log(`No matching variant found, using first variant:`, variantToUpdate);
        }

        // Update stock for the variant
        if (variantToUpdate.stock >= item.quantity) {
          const oldStock = variantToUpdate.stock;
          variantToUpdate.stock -= item.quantity;
          console.log(`Updated stock for variant ${variantToUpdate.weight}g: ${oldStock} -> ${variantToUpdate.stock} (-${item.quantity})`);
        } else {
          throw new Error(`Insufficient stock for product ${product.title} (${variantToUpdate.weight}g). Available: ${variantToUpdate.stock}, Requested: ${item.quantity}`);
        }
      } else {
        // Legacy product without variants - update main stock
        if (product.stock >= item.quantity) {
          const oldStock = product.stock;
          product.stock -= item.quantity;
          console.log(`Updated stock for legacy product ${product.title}: ${oldStock} -> ${product.stock} (-${item.quantity})`);
        } else {
          throw new Error(`Insufficient stock for product ${product.title}. Available: ${product.stock}, Requested: ${item.quantity}`);
        }
      }

      await product.save();
      console.log(`Stock updated successfully for product ${product.title}`);
    }
    
    console.log("All product stocks updated successfully");
    return true;
  } catch (error) {
    console.error('Error updating product stock:', error);
    throw error;
  }
};


export {
    addProduct,
    getAllProducts,
    deleteProduct,
    editProduct,
    getLimitedProducts,
    updateProductStock
}