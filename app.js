import express from 'express'
import cookieParser from 'cookie-parser'
import path from "path"
import compression from 'compression';
import { fileURLToPath } from 'url';
import { checkExpiredCookies, setCookieExpiryHeaders } from './middlewares/cookieMiddleware.js';

const app = express()

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CORS configuration
const allowedOrigins = ['http://localhost:5173','http://localhost:5174'];

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }

  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});


app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser())
app.use(express.json({limit:'16kb'}))
app.use(compression({ brotli: { quality: 11 } }))


// Add cookie middleware
app.use(checkExpiredCookies);
app.use(setCookieExpiryHeaders);

import adminRouter from './routes/admin.routes.js'
import productRouter from './routes/product.routes.js'
import categoryRouter from './routes/category.routes.js'
import authRouter from './routes/auth.routes.js'
import cartRouter from './routes/cart.routes.js'
import blogRouter from './routes/blog.routes.js'
app.use('/api/v1/admin',adminRouter)
app.use('/api/v1/product',productRouter)
app.use('/api/v1/category',categoryRouter)
app.use('/api/v1/auth',authRouter)
app.use('/api/v1/cart',cartRouter)
app.use('/api/v1/blog',blogRouter)



//normal user routes

import userRouter from './routes/user.routes.js'
app.use('/api/v2/user',userRouter)


//address route
import addressRouter from './routes/address.routes.js'
app.use('/api/v2/address',addressRouter)


import paymentRouter from './routes/payment.routes.js'
app.use('/api/v2/payment',paymentRouter)

import orderRouter from './routes/order.routes.js'
app.use('/api/v2/order',orderRouter)



//coupon routers
import couponRouter from './routes/coupon.routes.js'
app.use('/api/v2/coupon',couponRouter)


import discountRouter from './routes/discount.routes.js'
app.use('/api/v2/discount',discountRouter)


import checkDiscountRouter from './routes/couponCheck.routes.js'
app.use('/api/v2/checkcoupon',checkDiscountRouter)


import reviewRouter from './routes/review.routes.js'
app.use('/api/v2/review',reviewRouter)


import fakeRouter from './routes/fakeOrder.routes.js'
app.use('/api/v2/fake-orders', fakeRouter)



import comboRouter from './routes/combo.routes.js'
app.use('/api/v2/createcombo',comboRouter)



export {app}