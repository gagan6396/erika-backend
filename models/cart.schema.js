import mongoose, { Schema } from "mongoose";

const cartItemSchema = new Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  title: { type: String, required: true },      // snapshot
  image: { type: String, required: true },      // first image from product.images[]
  selling_price: { type: Number, required: true },      // snapshot from product.selling_price
  quantity: { type: Number, required: true, min: 1 },
  sku_id: { type: String, required: true },      // helpful for frontend & DB lookup
  // Variant information
  weight: { type: Number, required: true },     // selected weight in grams
  variant_id: { type: mongoose.Schema.Types.ObjectId }, // reference to specific variant
  variant_data: {                                // snapshot of variant data
    weight: { type: Number, required: true },
    price: { type: Number, required: true },
    selling_price: { type: Number, required: true },
    stock: { type: Number, required: true }
  }
}, { _id: false });

const cartSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Client",
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  totalPrice: {
    type: Number,
    default: 0
  },
  coupon: {
    code: { type: String },
    discount: { type: Number }
  },
//   isOrdered: {
//     type: Boolean,
//     default: false
//   }
}, { timestamps: true });

export const Cart = mongoose.model("Cart", cartSchema);
