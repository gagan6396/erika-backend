import { Types } from "mongoose";
import { Cart } from "../models/cart.schema.js";
import { Product } from "../models/product.schema.js";

const addToCart = async (req, res) => {
  try {
    const { item } = req.body;
    const userId = req.client._id; // Get user ID from authenticated user

    console.log("=== ADD TO CART DEBUG ===");
    console.log("Received item:", item);
    console.log("UserID:", userId);
    console.log("User type:", typeof userId);

    if (!item || !item._id) {
      console.error("Invalid item data received");
      return res.status(400).json({ message: "Invalid item data" });
    }

    const prodId = item._id || item.productId;
    console.log("Product ID:", prodId);

    // Validate ObjectId format
    if (!Types.ObjectId.isValid(prodId)) {
      console.error("Invalid product ID format:", prodId);
      return res.status(400).json({ message: "Invalid product ID format" });
    }

    // Find the product directly by ID instead of fetching all
    const prodd = await Product.findById(prodId);
    console.log("Found product:", prodd);

    if (!prodd) {
      console.error("Product not found for ID:", prodId);
      return res.status(404).json({ message: "Product not found" });
    }

    // Get variant information from the request
    const selectedWeight = item.weight || item.selectedWeight;
    const selectedVariant = item.variant || item.selectedVariant;
    
    console.log("Selected weight:", selectedWeight);
    console.log("Selected variant:", selectedVariant);
    
    // Find the specific variant based on weight or use the first variant
    let targetVariant = null;
    if (selectedWeight && prodd.variants && prodd.variants.length > 0) {
      targetVariant = prodd.variants.find(v => v.weight === selectedWeight);
    }
    
    // Fallback to first variant if no specific variant found
    if (!targetVariant && prodd.variants && prodd.variants.length > 0) {
      targetVariant = prodd.variants[0];
    }
    
    const productStock = targetVariant ? targetVariant.stock : 0;
    const productSellingPrice = targetVariant ? targetVariant.selling_price : 0;

    console.log("Target variant:", targetVariant);
    console.log("Product stock:", productStock);
    console.log("Product selling price:", productSellingPrice);

    if (productStock <= 0) {
      console.error("Product out of stock:", prodId);
      return res.status(400).json({ message: "Stock not available" });
    }

    // Find or create cart
    let cart = await Cart.findOne({ userId });
    console.log("Existing cart:", cart ? "Found" : "Not found");
    
    if (!cart) {
      console.log("Creating new cart for user:", userId);
      cart = new Cart({ userId, items: [] });
    }

    const existingItemIndex = cart.items.findIndex(i =>
      i.productId.equals(prodd._id) && 
      i.weight === (targetVariant ? targetVariant.weight : 1)
    );

    console.log("Existing item index:", existingItemIndex);

    if (existingItemIndex >= 0) {
      // Update quantity
      console.log("Updating existing item quantity");
      cart.items[existingItemIndex].quantity += 1;
    } else {
      // Add new item
      console.log("Adding new item to cart");
      
      // Validate required fields
      if (!prodd.title) {
        console.error("Product title is missing");
        return res.status(400).json({ message: "Product title is missing" });
      }
      
      if (!prodd.sku_id) {
        console.error("Product SKU is missing");
        return res.status(400).json({ message: "Product SKU is missing" });
      }
      
      const newItem = {
        productId: prodd._id,
        title: prodd.title,
        image: prodd.images?.[0] || "",
        quantity: 1,
        selling_price: productSellingPrice,
        sku_id: prodd.sku_id,
        weight: targetVariant ? targetVariant.weight : 1, // Default to 1g if no variant
        variant_id: targetVariant ? targetVariant._id : null,
        variant_data: targetVariant ? {
          weight: targetVariant.weight,
          price: targetVariant.price,
          selling_price: targetVariant.selling_price,
          stock: targetVariant.stock
        } : {
          weight: 1,
          price: 0,
          selling_price: productSellingPrice,
          stock: 0
        }
      };
      console.log("New item to add:", newItem);
      cart.items.push(newItem);
    }

    console.log("Saving cart...");
    let updatedCart;
    try {
      updatedCart = await cart.save();
      console.log("Cart saved successfully");
    } catch (saveError) {
      console.error("=== CART SAVE ERROR ===");
      console.error("Save error:", saveError);
      console.error("Save error name:", saveError.name);
      console.error("Save error message:", saveError.message);
      
      if (saveError.name === 'ValidationError') {
        console.error("Validation errors:", saveError.errors);
        return res.status(400).json({ 
          message: "Cart validation failed", 
          errors: Object.keys(saveError.errors).map(key => ({
            field: key,
            message: saveError.errors[key].message
          }))
        });
      }
      
      throw saveError; // Re-throw to be caught by outer catch block
    }

    if (!updatedCart) {
      console.error("Failed to save cart");
      return res.status(400).json({ message: "Cart is not saving" });
    }

    console.log("=== ADD TO CART SUCCESS ===");
    return res.status(200).json({
      message: "Item added to cart successfully",
      updatedCart,
    });

  } catch (error) {
    console.error("=== ADD TO CART ERROR ===");
    console.error("Error in addToCart:", error);
    console.error("Error stack:", error.stack);
    console.error("Error message:", error.message);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

const getAllCart = async (req, res) => {
  const {_id} = req.client
  try {
    console.log("INN HHEERREE",req.client);
    const allProds = await Cart.find({userId:_id})
    console.log("INN HHEERREE",allProds);
    
    if (!allProds || allProds.length === 0) {
      return res.status(401).json({ message: "No item in cart" })
    }

    return res.status(200).json({ message: "Cart Items fetched", allProds })
  } catch (error) {
    console.error("Error in getAllCart:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

const updateCart = async (req, res) => {
  try {
    const { item, qty } = req.body;
    const userId = req.client._id; // Get user ID from authenticated user

    const prodId = item.productId
    console.log("HHHHOOOOOOOOOOOOOO", item);

    console.log("HEJEHEHE ", prodId, userId, qty);
    
    // Step 1: Check if product exists and has enough stock
    const prod = await Product.findById(prodId);
    if (!prod) {
      return res.status(400).json({ message: "Product not found" });
    }

    // Get the specific variant from the cart item
    const cartItem = item;
    const itemWeight = cartItem.weight || 1;
    
    // Find the specific variant based on weight
    let targetVariant = null;
    if (prod.variants && prod.variants.length > 0) {
      targetVariant = prod.variants.find(v => v.weight === itemWeight);
    }
    
    // Fallback to first variant if no specific variant found
    if (!targetVariant && prod.variants && prod.variants.length > 0) {
      targetVariant = prod.variants[0];
    }
    
    const productStock = targetVariant ? targetVariant.stock : 0;

    if (qty > productStock) {
      return res.status(400).json({ message: "Product quantity cannot exceed available stock" });
    }

    // Step 2: Find user's cart
    const userCart = await Cart.findOne({ userId });
    if (!userCart) {
      return res.status(404).json({ message: "Cart not available or something went wrong" });
    }

    // Step 3: Check if the item exists in cart (considering weight/variant)
    const itemIndex = userCart.items.findIndex(cartItem => 
      cartItem.productId.equals(prodId) && 
      cartItem.weight === itemWeight
    );
    if (itemIndex === -1) {
      return res.status(404).json({ message: "Product not found in cart" });
    }

    // Step 4: Update quantity
    if (qty <= 0) {
      // Remove item if quantity is 0 or less
      userCart.items.splice(itemIndex, 1);
    } else {
      userCart.items[itemIndex].quantity = qty;
    }

    // Step 5: Save updated cart
    const updatedCart = await userCart.save({ validateBeforeSave: false });

    return res.status(200).json({ message: "Updation successful", updatedCart });
  } catch (error) {
    console.error("Error in updateCart:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { productId, weight } = req.body;
    const userId = req.client._id; // Get user ID from authenticated user

    console.log("Removing item:", productId, "weight:", weight, "for user:", userId);

    // Find user's cart
    const userCart = await Cart.findOne({ userId });
    if (!userCart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    // Find and remove the item by productId and weight
    const itemIndex = userCart.items.findIndex(item => 
      item.productId.equals(new Types.ObjectId(productId)) && item.weight === weight
    );

    if (itemIndex === -1) {
      return res.status(404).json({ message: "Product not found in cart" });
    }

    // Remove the item
    userCart.items.splice(itemIndex, 1);

    // Save updated cart
    const updatedCart = await userCart.save();

    return res.status(200).json({
      message: "Item removed successfully",
      updatedCart
    });

  } catch (error) {
    console.error("Error in removeFromCart:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// NEW FUNCTION: Clear entire cart after successful checkout
const clearCart = async (req, res) => {
  try {
    const userId = req.client._id; // Get user ID from authenticated user

    console.log("Clearing cart for user:", userId);

    // Find user's cart
    const userCart = await Cart.findOne({ userId });
    if (!userCart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    // Clear all items from cart
    userCart.items = [];

    // Save updated cart
    const updatedCart = await userCart.save();

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      updatedCart
    });

  } catch (error) {
    console.error("Error in clearCart:", error);
    return res.status(500).json({ 
      success: false,
      message: "Internal server error" 
    });
  }
};

export {
  addToCart,
  getAllCart,
  updateCart,
  removeFromCart,
  clearCart
};