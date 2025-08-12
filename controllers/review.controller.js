import { Client } from "../models/client.schema.js";
import { Review } from "../models/review.schema.js";


const addReview = async(req,res)=>{
    const {_id} = req.client
    const { name,rating,review,productId } = req.body

    const isLoggedIn = await Client.findById(_id)

    if(!isLoggedIn){
        return res.status(400).json({message:"User not loggedIn"})
    }

    if(!name || !rating || !review){
        return res.status(400).json({message:"Fields cannot be empty"})
    }

    const addreview = await Review.create({
        id:_id,
        name,
        rating,
        review,
        productId
    })

    if(!addreview){
        return res.status(400).json({message:"Unable to add review"})
    }

    return res.status(200).json({message:"Review has been added",addreview})

}

const getAllReviews = async (req, res) => {
    try {
      const { productId, page = 1, limit = 4 } = req.body;
      
      // Convert page and limit to numbers
      const pageNumber = parseInt(page);
      const limitNumber = parseInt(limit);
      
      // Calculate skip value for pagination
      const skip = (pageNumber - 1) * limitNumber;
      
      // Get total count of reviews for this product
      const totalReviews = await Review.countDocuments({ productId });
      
      // Calculate total pages
      const totalPages = Math.ceil(totalReviews / limitNumber);
      
      // Fetch reviews with pagination
      const allReviews = await Review.find({ productId })
        .sort({ createdAt: -1 }) // Sort by newest first
        .skip(skip)
        .limit(limitNumber);
      
      if (!allReviews || allReviews.length === 0) {
        return res.status(200).json({
          message: "No reviews available",
          allReviews: [],
          totalReviews: 0,
          totalPages: 0
        });
      }
      
      return res.status(200).json({
        message: "Reviews Fetched",
        allReviews,
        totalReviews,
        totalPages
      });
      
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message
      });
    }
  };


export {
    addReview,
    getAllReviews
}