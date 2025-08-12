import Razorpay from "razorpay";
import { Order } from "../models/order.schema.js";
import { Client } from "../models/client.schema.js";
import { updateProductStock } from "./product.controller.js";





const razorpay = new Razorpay({
    key_id: process.env.KEY_ID,
    key_secret: process.env.KEY_SECRET,
  });


  const createPaidOrder = async (req, res) => {
    try {
        const {items,shippingAddress,paymentMethod,subtotal,shippingCharge,totalAmount,orderDate,paymentInfo}= req.body
        const userId = req.client._id; // Get user ID from authenticated user
        console.log("HELLO GAGAGAGAGAGAAN =",items);

      // Update product stock before creating the order
      try {
        await updateProductStock(items);
        console.log("Stock updated successfully for all products");
      } catch (stockError) {
        console.error("Failed to update stock:", stockError);
        return res.status(400).json({ 
          success: false, 
          message: stockError.message || "Insufficient stock for one or more products" 
        });
      }

      const order = await Order.create(
        {
            user:userId,
            items,
            shippingAddress,
            amount:subtotal,
            paymentStatus:"paid",
            paymentInfo


        }
      );
      res.status(201).json({ success: true, order });
    } catch (error) {
      console.error("Failed to save paid order:", error);
      res.status(500).json({ success: false, message: "Failed to store order after payment" });
    }
  };

  const createOrder = async(req,res)=>{
    console.log("=== CREATE ORDER ENDPOINT HIT ===");
    
    
    try {
        console.log("Full request body:", req.body);
        console.log("Authenticated user:", req.client);
        
        const {items,shippingAddress,paymentMethod,subtotal,shippingCharge,totalAmount,orderDate,paymentInfo}= req.body
        const userId = req.client._id; // Get user ID from authenticated user
        
        console.log("Creating order with items:", items);
        console.log("User ID from auth:", userId);

        // Validate that items array is present
        if (!items || !Array.isArray(items) || items.length === 0) {
          console.error("Invalid items data:", items);
          return res.status(400).json({ 
            success: false, 
            message: "Invalid or missing items data" 
          });
        }

        // Update product stock before creating the order
        try {
          await updateProductStock(items);
          console.log("Stock updated successfully for all products");
        } catch (stockError) {
          console.error("Failed to update stock:", stockError);
          return res.status(400).json({ 
            success: false, 
            message: stockError.message || "Insufficient stock for one or more products" 
          });
        }

        // Determine payment status based on payment method
        const paymentStatus = paymentMethod === 'online' ? 'paid' : 'pending';

        console.log("About to create order with data:", {
          user: userId,
          items,
          shippingAddress,
          amount: subtotal,
          paymentStatus,
          paymentInfo: paymentInfo || null
        });

        // Ensure each item includes variant info
        const itemsWithVariant = await Promise.all(items.map(async (item) => {
          // If the item already has variant_data and weight, use it
          if (item.variant_data && item.weight) {
            return {
              productId: item.productId,
              title: item.title,
              image: item.image,
              selling_price: item.price || item.selling_price,
              quantity: item.quantity,
              weight: item.weight,
              sku_id: item.sku_id || 'SKU-' + item.productId,
              variant_id: item.variant_id,
              variant_data: item.variant_data
            };
          }
          
          // If no variant_data but has weight, try to find the product and variant
          if (item.weight) {
            try {
              const Product = await import('../models/product.schema.js').then(m => m.Product);
              const prod = await Product.findById(item.productId);
              let variant = null;
              if (prod && prod.variants && prod.variants.length > 0) {
                variant = prod.variants.find(v => v.weight === item.weight) || prod.variants[0];
              }
              return {
                productId: item.productId,
                title: item.title,
                image: item.image,
                selling_price: item.price || item.selling_price,
                quantity: item.quantity,
                weight: variant ? variant.weight : item.weight,
                sku_id: item.sku_id || prod?.sku_id || 'SKU-' + item.productId,
                variant_id: variant ? variant._id : undefined,
                variant_data: variant ? {
                  weight: variant.weight,
                  price: variant.price,
                  selling_price: variant.selling_price,
                  stock: variant.stock
                } : undefined
              };
            } catch (error) {
              console.error("Error processing item variant:", error);
              // Fallback to basic item structure
              return {
                productId: item.productId,
                title: item.title,
                image: item.image,
                selling_price: item.price || item.selling_price,
                quantity: item.quantity,
                weight: item.weight || 1,
                sku_id: item.sku_id || 'SKU-' + item.productId
              };
            }
          }
          
          // Fallback for items without variant info
          return {
            productId: item.productId,
            title: item.title,
            image: item.image,
            selling_price: item.price || item.selling_price,
            quantity: item.quantity,
            weight: 1,
            sku_id: item.sku_id || 'SKU-' + item.productId
          };
        }));
        const order = await Order.create({
            user: userId,
            items: itemsWithVariant,
            shippingAddress,
            amount: subtotal,
            paymentStatus: paymentStatus,
            paymentInfo: paymentInfo || null
        });

        console.log("Order created successfully:", order);
        res.status(201).json({ success: true, order });
    } catch (error) {
        console.error("Failed to create order:", error);
        console.error("Error name:", error.name);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
        
        // Check if it's a validation error
        if (error.name === 'ValidationError') {
            console.error("Validation errors:", error.errors);
            return res.status(400).json({ 
                success: false, 
                message: "Order validation failed",
                errors: Object.keys(error.errors).map(key => ({
                    field: key,
                    message: error.errors[key].message
                }))
            });
        }
        
        res.status(500).json({ success: false, message: "Failed to create order" });
    }
  };

  const createRazorpayOrder = async(req,res)=>{
    console.log("=== CREATE RAZORPAY ORDER STARTED ===");
    try {
        var { amount } = req.body; // in INR
        console.log("Received amount:", amount);

         amount = parseInt(amount)
         console.log("Parsed amount:", amount);

        const options = {
          amount: amount * 100, // convert to paise
          currency: 'INR',
          receipt: `rcpt_${Math.floor(Math.random() * 10000)}`
        };
        console.log("Razorpay options:", options);

        const order = await razorpay.orders.create(options)
        console.log("Razorpay order created:", order);

        res.json({
          success: true,
          order,
        });
      } catch (err) {
        console.error('=== RAZORPAY ORDER CREATION ERROR ===');
        console.error('Razorpay order error:', err);
        res.status(500).json({ success: false, message: 'Failed to create Razorpay order' });
      }

  }

  const getAllOrders = async (req, res) => {
    try {
        console.log("=== GET ALL ORDERS ENDPOINT HIT ===");
        const { user, page = 1, limit = 10 } = req.body;
        console.log("Request body:", { user, page, limit });

        // Validate user ID
        if (!user || !user.match(/^[0-9a-fA-F]{24}$/)) {
          console.error("Invalid user ID:", user);
          return res.status(400).json({ 
            message: "Invalid user ID provided" 
          });
        }

        // Convert page and limit to numbers
        const pageNumber = parseInt(page);
        const limitNumber = parseInt(limit);

        // Calculate skip value for pagination
        const skip = (pageNumber - 1) * limitNumber;

        console.log("Searching for orders with user ID:", user);
        console.log("Pagination params:", { pageNumber, limitNumber, skip });

        // Get total count of orders for the user
        const totalOrders = await Order.countDocuments({ user });
        console.log("Total orders found for user:", totalOrders);

        // Get orders with pagination
        const orders = await Order.find({ user })
            .sort({ createdAt: -1 }) // Sort by newest first
            .skip(skip)
            .limit(limitNumber)
            .populate({
                path: 'items.productId',
                select: 'title price image description' // Select only needed fields
            })
            .lean(); // Use lean() for better performance

        console.log("Orders retrieved:", orders.length);
        console.log("Sample order:", orders[0]);

        if (!orders) {
            console.log("No orders found");
            return res.status(400).json({ message: "Unable to get orders" });
        }

        // Calculate pagination metadata
        const totalPages = Math.ceil(totalOrders / limitNumber);
        const hasNextPage = pageNumber < totalPages;
        const hasPrevPage = pageNumber > 1;

        const response = {
            message: "Orders fetched successfully",
            orders,
            pagination: {
                currentPage: pageNumber,
                totalPages,
                totalOrders,
                hasNextPage,
                hasPrevPage,
                limit: limitNumber
            }
        };

        console.log("Sending response:", response);
        return res.status(200).json(response);

    } catch (error) {
        console.error("Error fetching orders:", error);
        return res.status(500).json({ 
            message: "Internal server error", 
            error: error.message 
        });
    }
};
  const getEveryOrder = async (req, res) => {
    try {
      // Get page and limit from req.body, with default values
      const { page = 1, limit = 10 } = req.body;
      
      // Calculate skip value for pagination
      const skip = (page - 1) * limit;
      
      // Get total count of orders for pagination info
      const totalOrders = await Order.countDocuments({});
      
      // Get orders with pagination
      const allOrders = await Order.find({})
        .sort({ createdAt: -1 }) // Sort by newest first
        .skip(skip)
        .limit(parseInt(limit));
      
      if (!allOrders || allOrders.length === 0) {
        return res.status(404).json({ message: "No orders found" });
      }
      
      // Calculate pagination info
      const totalPages = Math.ceil(totalOrders / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;
      
      // If you need to get customer info for each order
      const ordersWithCustomers = await Promise.all(
        allOrders.map(async (order) => {
          try {
            const customer = await Client.findOne({ user: order.user });
            return {
              ...order.toObject(),
              customerInfo: customer || null
            };
          } catch (error) {
            console.error(`Error fetching customer for order ${order._id}:`, error);
            return {
              ...order.toObject(),
              customerInfo: null
            };
          }
        })
      );
      
      return res.status(200).json({
        message: "Orders fetched successfully",
        orders: ordersWithCustomers,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalOrders,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit)
        }
      });
      
    } catch (error) {
      console.error("Error fetching orders:", error);
      return res.status(500).json({ 
        message: "Server error while fetching orders",
        error: error.message 
      });
    }
  };

  const updateStatus = async(req,res) => {
    try {
        const {orderId, newDeliveryStatus, newStatus} = req.body
        
        // Validate that orderId is provided
        if (!orderId) {
            return res.status(400).json({message: "Order ID is required"})
        }

        // Find the specific order by its _id
        const order = await Order.findById(orderId)
        console.log("Found order: ", order, newDeliveryStatus, newStatus);

        if (!order) {
            return res.status(404).json({message: "Order not found"})
        }

        // Update fields directly on the order object
        if (newStatus) {
            order.paymentStatus = newStatus;
            if (order.paymentInfo) {
                order.paymentInfo.status = newStatus;
            }
        }
        
        if (newDeliveryStatus) {
            order.isDelivered = newDeliveryStatus;
            // Add delivery timestamp if status is 'delivered'
            if (newDeliveryStatus === 'delivered') {
                order.deliveredAt = new Date();
            }
        }
        
        // Update timestamp
        order.updatedAt = new Date();

        // Save the updated order
        const updated = await order.save();

        console.log("Updated order: ", updated);
        
        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order: updated
        })
        
    } catch (error) {
        console.error("Error updating order status:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

const deleteOrder = async(req, res) => {
  try {
      const { orderId } = req.body;
      console.log("THe IDIDI",orderId);
      
      // Alternative: const { orderId } = req.params; if using URL params
      
      // Validate that orderId is provided
      if (!orderId) {
          return res.status(400).json({
              success: false,
              message: "Order ID is required"
          });
      }

      // Find and delete the order
      const deletedOrder = await Order.findByIdAndDelete(orderId);

      if (!deletedOrder) {
          return res.status(404).json({
              success: false,
              message: "Order not found"
          });
      }

      console.log("Deleted order:", deletedOrder._id);
      
      return res.status(200).json({
          success: true,
          message: "Order deleted successfully",
          deletedOrderId: deletedOrder._id
      });
      
  } catch (error) {
      console.error("Error deleting order:", error);
      return res.status(500).json({
          success: false,
          message: "Internal server error"
      });
  }
};


export{
    createOrder,
    createRazorpayOrder,
    getAllOrders,
    createPaidOrder,
    getEveryOrder,
    updateStatus,
    deleteOrder
  }