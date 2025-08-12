// controllers/paymentController.js
import { Client } from '../models/client.schema.js';
import crypto from 'crypto';
import { Coupon } from '../models/coupon.schema.js';

export const verifyPayment = async (req, res) => {
  try {
    console.log("=== PAYMENT VERIFICATION STARTED ===");
    console.log("Request body:", req.body);
    console.log("Authenticated user:", req.client);
    
    const { response, coupon, referrer } = req.body;
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = response;
    const {_id} = req.client

    console.log("Extracted data:");
    console.log("- razorpay_order_id:", razorpay_order_id);
    console.log("- razorpay_payment_id:", razorpay_payment_id);
    console.log("- razorpay_signature:", razorpay_signature);
    console.log("- coupon:", coupon);
    console.log("- referrer:", referrer);
    console.log("- user _id:", _id);
    
    console.log(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    console.log("INSIDE REQUEST CLIENT CHECK :: ",req.client);
    
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac("sha256", process.env.KEY_SECRET)
      .update(body)
      .digest("hex");

    console.log("Signature verification:");
    console.log("- Expected signature:", expectedSignature);
    console.log("- Received signature:", razorpay_signature);
    console.log("- Signatures match:", expectedSignature === razorpay_signature);

    if (expectedSignature === razorpay_signature) {

      console.log("Verifying referererer :", coupon);
      
   
      if(!referrer){
        console.log("=== PAYMENT COUPON TRACKING ===");
        console.log("Processing coupon:", coupon);
        
        const ress = await Coupon.findOne({coupon_code:coupon})
        if(ress){
          console.log("Coupon found:", ress.coupon_name);
          console.log("Current usage count:", ress.count);
          
          // Check if user has already used this coupon
          const client = await Client.findById(_id);
          const hasUsedCoupon = client.usedCoupons.includes(coupon);
          
          console.log("User has already used this coupon:", hasUsedCoupon);
          
          if (!hasUsedCoupon) {
            console.log("Adding coupon to user's used coupons and incrementing count");
            
            // Add coupon to user's used coupons
            await Client.findByIdAndUpdate(_id,
              {
               $push:{
                usedCoupons:coupon
               }
              },
              {new:true}
            )
            
            // Increment the coupon usage count only once per successful payment
            const updatedCoupon = await Coupon.findByIdAndUpdate(ress._id, {
              $inc: { count: 1 }
            }, { new: true })
            
            console.log("Coupon usage tracked successfully");
            console.log("New usage count:", updatedCoupon.count);
          } else {
            console.log("Coupon already used by this user, skipping count increment");
          }
        } else {
          console.log("Coupon not found in database");
        }
      }

      // console.log("COUPON RESPONSEEEEEE!!!! ::: ",ress)

      if(referrer){
        await Client.findByIdAndUpdate(_id,
          {
            $set:{
              status:1
            }
          },
          {new:true}
        )
      }
      
      console.log("=== PAYMENT VERIFICATION SUCCESSFUL ===");
      res.json({ success: true, message: "Payment verified" });
    } else {
      console.log("=== PAYMENT VERIFICATION FAILED - INVALID SIGNATURE ===");
      res.status(400).json({ success: false, message: "Invalid signature" });
    }
  } catch (err) {
    console.error('=== PAYMENT VERIFICATION ERROR ===');
    console.error('Payment verification failed:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
