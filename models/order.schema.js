import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client', // Reference to your User model
    required: true
  },
  items: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product', // Reference to your Product model
        required: true
      },
      title: { type: String, required: true },      // snapshot
      image: { type: String, required: true },      // snapshot
      selling_price: { type: Number, required: true }, // snapshot
      sku_id: { type: String, required: true },     // snapshot
      quantity: {
        type: Number,
        required: true,
        min: 1
      },
      // Variant information
      weight: { type: Number, required: true },     // selected weight in grams
      variant_id: { type: mongoose.Schema.Types.ObjectId }, // reference to specific variant
      variant_data: {                                // snapshot of variant data
        weight: { type: Number, required: true },
        price: { type: Number, required: true },
        selling_price: { type: Number, required: true },
        stock: { type: Number, required: true }
      }
    }
  ],
  shippingAddress: {
    firstname: String,
    lastname:String,
    mobile_no: String,
    address: String,
    city: String,
    state: String,
    pincode: String
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  isDelivered: {
    type: String,
    default: 'pending',
    enum: ['pending', 'cancelled', 'shipped','delivered'],
  },
  deliveredAt: Date,
  paymentInfo:{
    id:{
      type:String
    },
    status:{
      type:String
    }
  }
 
},{timestamps:true});

export const Order = mongoose.model('Order', orderSchema);

