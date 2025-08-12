import express from 'express'
import { faker } from '@faker-js/faker'

const router = express.Router()

// ====================
// INDIAN DATA ARRAYS
// ====================

// Indian First Names
const indianFirstNames = {
  male: [
    'Aarav', 'Arjun', 'Advik', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Shaurya',
    'Atharv', 'Vivaan', 'Aditya', 'Vihaan', 'Sai', 'Aryan', 'Rudra', 'Kabir',
    'Arnav', 'Shivansh', 'Abhinav', 'Tanish', 'Harsh', 'Karan', 'Yuvraj', 'Rohan',
    'Rahul', 'Priyanshu', 'Ansh', 'Daksh', 'Shivam', 'Om', 'Rishabh', 'Mohit',
    'Raj', 'Varun', 'Akash', 'Nikhil', 'Sagar', 'Deepak', 'Ashwin', 'Vikram'
  ],
  female: [
    'Aadhya', 'Ananya', 'Aanya', 'Diya', 'Pihu', 'Priya', 'Avni', 'Myra',
    'Sara', 'Anika', 'Riya', 'Kavya', 'Ishita', 'Tara', 'Aditi', 'Shreya',
    'Kiara', 'Navya', 'Ayushi', 'Khushi', 'Pooja', 'Swara', 'Arya', 'Nisha',
    'Sakshi', 'Radhika', 'Anjali', 'Neha', 'Divya', 'Meera', 'Sanya', 'Janvi',
    'Isha', 'Mansi', 'Simran', 'Tanvi', 'Urvi', 'Vaidehi', 'Zara', 'Naina'
  ]
}

// Indian Last Names
const indianLastNames = [
  'Sharma', 'Verma', 'Gupta', 'Agarwal', 'Patel', 'Singh', 'Kumar', 'Jain',
  'Mehta', 'Shah', 'Reddy', 'Nair', 'Rao', 'Iyer', 'Menon', 'Pillai',
  'Chandra', 'Banerjee', 'Mukherjee', 'Chatterjee', 'Ghosh', 'Sinha', 'Jha',
  'Mishra', 'Tiwari', 'Pandey', 'Shukla', 'Dubey', 'Saxena', 'Srivastava',
  'Kapoor', 'Malhotra', 'Khanna', 'Arora', 'Sethi', 'Chopra', 'Batra',
  'Aggarwal', 'Joshi', 'Thakur', 'Rajput', 'Chauhan', 'Yadav', 'Maurya','Dhyani'
]

// Indian Cities with States
const indianCitiesWithStates = [
  { city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
  { city: 'Delhi', state: 'Delhi', pincode: '110001' },
  { city: 'Bangalore', state: 'Karnataka', pincode: '560001' },
  { city: 'Hyderabad', state: 'Telangana', pincode: '500001' },
  { city: 'Ahmedabad', state: 'Gujarat', pincode: '380001' },
  { city: 'Chennai', state: 'Tamil Nadu', pincode: '600001' },
  { city: 'Kolkata', state: 'West Bengal', pincode: '700001' },
  { city: 'Surat', state: 'Gujarat', pincode: '395001' },
  { city: 'Pune', state: 'Maharashtra', pincode: '411001' },
  { city: 'Jaipur', state: 'Rajasthan', pincode: '302001' },
  { city: 'Lucknow', state: 'Uttar Pradesh', pincode: '226001' },
  { city: 'Kanpur', state: 'Uttar Pradesh', pincode: '208001' },
  { city: 'Nagpur', state: 'Maharashtra', pincode: '440001' },
  { city: 'Indore', state: 'Madhya Pradesh', pincode: '452001' },
  { city: 'Thane', state: 'Maharashtra', pincode: '400601' },
  { city: 'Bhopal', state: 'Madhya Pradesh', pincode: '462001' },
  { city: 'Visakhapatnam', state: 'Andhra Pradesh', pincode: '530001' },
  { city: 'Patna', state: 'Bihar', pincode: '800001' },
  { city: 'Vadodara', state: 'Gujarat', pincode: '390001' },
  { city: 'Ludhiana', state: 'Punjab', pincode: '141001' },
  { city: 'Agra', state: 'Uttar Pradesh', pincode: '282001' },
  { city: 'Nashik', state: 'Maharashtra', pincode: '422001' },
  { city: 'Faridabad', state: 'Haryana', pincode: '121001' },
  { city: 'Meerut', state: 'Uttar Pradesh', pincode: '250001' },
  { city: 'Rajkot', state: 'Gujarat', pincode: '360001' },
  { city: 'Varanasi', state: 'Uttar Pradesh', pincode: '221001' },
  { city: 'Srinagar', state: 'Jammu and Kashmir', pincode: '190001' },
  { city: 'Amritsar', state: 'Punjab', pincode: '143001' },
  { city: 'Allahabad', state: 'Uttar Pradesh', pincode: '211001' },
  { city: 'Coimbatore', state: 'Tamil Nadu', pincode: '641001' },
  { city: 'Jabalpur', state: 'Madhya Pradesh', pincode: '482001' },
  { city: 'Gwalior', state: 'Madhya Pradesh', pincode: '474001' },
  { city: 'Vijayawada', state: 'Andhra Pradesh', pincode: '520001' },
  { city: 'Jodhpur', state: 'Rajasthan', pincode: '342001' },
  { city: 'Madurai', state: 'Tamil Nadu', pincode: '625001' },
  { city: 'Raipur', state: 'Chhattisgarh', pincode: '492001' },
  { city: 'Kota', state: 'Rajasthan', pincode: '324001' },
  { city: 'Guwahati', state: 'Assam', pincode: '781001' },
  { city: 'Chandigarh', state: 'Chandigarh', pincode: '160001' },
  { city: 'Thiruvananthapuram', state: 'Kerala', pincode: '695001' },
  { city: 'Solapur', state: 'Maharashtra', pincode: '413001' },
  { city: 'Hubli', state: 'Karnataka', pincode: '580001' },
  { city: 'Mysore', state: 'Karnataka', pincode: '570001' },
  { city: 'Tiruchirappalli', state: 'Tamil Nadu', pincode: '620001' },
  { city: 'Bareilly', state: 'Uttar Pradesh', pincode: '243001' },
  { city: 'Aligarh', state: 'Uttar Pradesh', pincode: '202001' },
  { city: 'Salem', state: 'Tamil Nadu', pincode: '636001' },
  { city: 'Moradabad', state: 'Uttar Pradesh', pincode: '244001' },
  { city: 'Warangal', state: 'Telangana', pincode: '506001' },
  { city: 'Guntur', state: 'Andhra Pradesh', pincode: '522001' }
]

// Indian Phone Prefixes
const indianPhonePrefixes = ['70', '71', '63', '78', '79', '80', '81', '82', '83', '84', '85', '86', '87', '88', '89', '90', '91', '92', '93', '94', '95', '96', '97', '98', '99']

// Indian Email Domains
const indianEmailDomains = ['gmail.com']

// Indian Product Categories and Products with FIXED PRICES
const indianProducts = [
  // Spiritual & Religious
  { name: '5 Mukhi Rudraksha', category: 'Spiritual', price: 499, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1753757135/products/xz2kxxnzeul69zpxduk8.png' },
  { name: '7 Mukhi Rudraksha', category: 'Spiritual', price: 399, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1753735585/products/dg2rgaubfoaochvw6w8r.png' },
  { name: 'Rudraksha Mala (108 Beads)', category: 'Spiritual', price: 249, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1753735219/products/jawhtwuvmexnccf193q9.png' },
  { name: 'Om Pendant Silver', category: 'Spiritual', price: 199, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1753734869/products/ergf2cghem3zjsx164nh.png' },
  { name: 'Ganesha Locket Gold Plated', category: 'Spiritual', price: 599, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1753734529/products/mbjgrkodmvy8mlzlrwjt.png' },
  { name: 'Shiva Trishul Pendant', category: 'Spiritual', price: 399, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1753734161/products/ofbxlhtbqnajdlmxu9qs.png' },
  { name: 'Hanuman Chalisa Yantra', category: 'Spiritual', price: 349, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1753733789/products/kfx0yuhmigaydtkoerfi.png' },
  { name: 'Krishna Pendant', category: 'Spiritual', price: 149, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1753733475/products/znjguq58uyqlsr2z3oew.png' },
  { name: 'Durga Mata Locket', category: 'Spiritual', price: 199, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1753732503/products/fejupfhf2dbcvjiphzhi.png' },
  { name: 'Tulsi Mala', category: 'Spiritual', price: 499, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1753754447/products/lkawkprlpajdmia0visc.png' },
  
  // Ayurvedic Products
  // { name: 'Ashwagandha Capsules', category: 'Ayurvedic', price: 599, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1752930165/products/xflboetcssldhsj0a74j.png' },
  // { name: 'Triphala Powder', category: 'Ayurvedic', price: 299, image: 'https://res.cloudinary.com/dk4vaxjka/image/upload/v1752930165/products/xflboetcssldhsj0a74j.png' },
  // { name: 'Brahmi Hair Oil', category: 'Ayurvedic', price: 499, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400' },
  // { name: 'Chyawanprash', category: 'Ayurvedic', price: 399, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400' },
  // { name: 'Arjuna Tablets', category: 'Ayurvedic', price: 549, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400' },
  
  // // Traditional Items
  // { name: 'Brass Diya Set', category: 'Traditional', price: 349, image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400' },
  // { name: 'Copper Kalash', category: 'Traditional', price: 899, image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400' },
  // { name: 'Incense Sticks Pack', category: 'Traditional', price: 149, image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400' },
  // { name: 'Camphor Tablets', category: 'Traditional', price: 99, image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400' },
  // { name: 'Kumkum Powder', category: 'Traditional', price: 129, image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400' },
  
  // // Gemstones
  // { name: 'Yellow Sapphire Ring', category: 'Gemstones', price: 599, image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400' },
  // { name: 'Ruby Stone', category: 'Gemstones', price: 499, image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400' },
  // { name: 'Emerald Pendant', category: 'Gemstones', price: 799, image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400' },
  // { name: 'Pearl Necklace', category: 'Gemstones', price: 299, image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400' },
  // { name: 'Coral Ring', category: 'Gemstones', price: 199, image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400' }
]

// Indian Order Statuses
const indianOrderStatuses = [
  'Order Placed', 'Shipped'
]

// Indian Payment Methods
const indianPaymentMethods = [
  'UPI', 'Google Pay', 'Credit Card', 'Debit Card', 'Net Banking'
]

// ====================
// INDIAN DATA GENERATOR FUNCTIONS
// ====================

// Generate Indian Name
const generateIndianName = () => {
  const gender = faker.helpers.arrayElement(['male', 'female'])
  const firstName = faker.helpers.arrayElement(indianFirstNames[gender])
  const lastName = faker.helpers.arrayElement(indianLastNames)
  return `${firstName} ${lastName}`
}

// Generate Indian Phone Number
const generateIndianPhone = () => {
  const prefix = faker.helpers.arrayElement(indianPhonePrefixes)
  const number = faker.string.numeric(8)
  return `+91 ${prefix}${number}`
}

// Generate Indian Email
const generateIndianEmail = (name) => {
  const domain = faker.helpers.arrayElement(indianEmailDomains)
  const username = name.toLowerCase().replace(/\s+/g, '.')
  return `${username}@${domain}`
}

// Generate Indian Address
const generateIndianAddress = () => {
  const location = faker.helpers.arrayElement(indianCitiesWithStates)
  const streetNames = ['MG Road', 'Main Road', 'Station Road', 'Gandhi Nagar', 'Nehru Street', 'Park Street', 'Commercial Street', 'Brigade Road', 'Residency Road']
  const areas = ['Sector', 'Block', 'Phase', 'Extension', 'Colony', 'Nagar', 'Vihar', 'Enclave']
  
  return {
    street: `${faker.location.buildingNumber()}, ${faker.helpers.arrayElement(streetNames)}`,
    area: `${faker.helpers.arrayElement(areas)} ${faker.number.int({ min: 1, max: 20 })}`,
    city: location.city,
    state: location.state,
    pincode: location.pincode,
    country: 'India'
  }
}

// Generate Indian Product (ABSOLUTELY NO RANDOM PRICES)
const generateIndianProduct = () => {
  const product = faker.helpers.arrayElement(indianProducts)
  
  return {
    productId: faker.database.mongodbObjectId(),
    name: product.name,
    category: product.category,
    image: product.image,
    price: product.price, // ONLY FIXED PRICE FROM ARRAY
    quantity: faker.number.int({ min: 1, max: 1 })
  }
}

// Generate one Indian fake order
const generateIndianFakeOrder = () => {
  const customerName = generateIndianName()
  const customerEmail = generateIndianEmail(customerName)
  const customerPhone = generateIndianPhone()
  const customerAddress = generateIndianAddress()
  
  // Generate 1-4 items per order with FIXED PRICES ONLY
  const items = Array.from({ length: faker.number.int({ min: 1, max: 1 }) }, () => {
    const product = generateIndianProduct()
    return {
      productId: product.productId,
      name: product.name,
      category: product.category,
      image: product.image,
      quantity: product.quantity,
      price: product.price, // FIXED PRICE FROM PRODUCT ARRAY
      total: product.price * product.quantity // Calculate total using ONLY fixed price
    }
  })

  const subtotal = items.reduce((sum, item) => sum + item.total, 0)
  
  // No shipping charges - removed as requested
  const shipping = 0
  
  // No discounts - removed to avoid any random calculations
  const discountPercentage = 0
  const discount = 0
  
  const total = subtotal // Total is just the subtotal

  // Generate delivery time based on location (metro vs non-metro)
  const isMetroCity = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad'].includes(customerAddress.city)
  const deliveryDays = isMetroCity ? faker.number.int({ min: 2, max: 5 }) : faker.number.int({ min: 5, max: 10 })
  
  return {
    _id: faker.database.mongodbObjectId(),
    user: faker.database.mongodbObjectId(),
    orderNumber: `IND${faker.string.numeric(8)}`,
    customer: customerName,
    email: customerEmail,
    phone: customerPhone,
    address: customerAddress,
    items,
    subtotal,
    shipping,
    discount,
    discountPercentage,
    total,
    status: faker.helpers.arrayElement(indianOrderStatuses),
    paymentMethod: faker.helpers.arrayElement(indianPaymentMethods),
    paymentStatus: faker.helpers.arrayElement(['Pending', 'Paid', 'Failed', 'Refunded']),
    isMetroDelivery: isMetroCity,
    estimatedDelivery: faker.date.future({ days: deliveryDays }),
    trackingNumber: `TRK${faker.string.alphanumeric(10).toUpperCase()}`,
    createdAt: faker.date.recent({ days: 30 }),
    updatedAt: faker.date.recent({ days: 7 }),
    notes: faker.helpers.maybe(() => faker.helpers.arrayElement([
      'Handle with care - Fragile items',
      'Gift wrapping requested',
      'Deliver before festival',
      'Special occasion order',
      'Corporate bulk order'
    ]), { probability: 0.2 })
  }
}

router.get('/', (req, res) => {
    try {
      const count = Math.min(parseInt(req.query.count) || 10, 100) // Limit to 100 orders max
      const orders = Array.from({ length: count }, generateIndianFakeOrder)
      
      res.json({
        success: true,
        count: orders.length,
        data: orders,
        message: `Generated ${orders.length} Indian fake orders with fixed prices`
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        message: 'Error generating Indian fake orders'
      })
    }
  })
  
  // Route: /api/v2/fake-orders/stats
  router.get('/stats', (req, res) => {
    try {
      const count = parseInt(req.query.count) || 50
      const orders = Array.from({ length: count }, generateIndianFakeOrder)
      
      // Generate stats
      const stats = {
        totalOrders: orders.length,
        totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
        averageOrderValue: Math.round(orders.reduce((sum, order) => sum + order.total, 0) / orders.length),
        statusBreakdown: {},
        paymentMethodBreakdown: {},
        topCities: {},
        topProducts: {}
      }
      
      // Calculate breakdowns
      orders.forEach(order => {
        // Status breakdown
        stats.statusBreakdown[order.status] = (stats.statusBreakdown[order.status] || 0) + 1
        
        // Payment method breakdown
        stats.paymentMethodBreakdown[order.paymentMethod] = (stats.paymentMethodBreakdown[order.paymentMethod] || 0) + 1
        
        // Top cities
        stats.topCities[order.address.city] = (stats.topCities[order.address.city] || 0) + 1
        
        // Top products
        order.items.forEach(item => {
          stats.topProducts[item.name] = (stats.topProducts[item.name] || 0) + item.quantity
        })
      })
      
      res.json({
        success: true,
        stats,
        message: 'Indian orders statistics generated with fixed prices'
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        message: 'Error generating statistics'
      })
    }
  })
  
  // Route: /api/v2/fake-orders/recent
  router.get('/recent', (req, res) => {
    try {
      const count = Math.min(parseInt(req.query.count) || 5, 20) // Limit to 20 recent orders
      const orders = Array.from({ length: count }, () => {
        const order = generateIndianFakeOrder()
        // Make orders more recent (last 24 hours)
        order.createdAt = faker.date.recent({ days: 1 })
        return order
      })
      
      // Sort by most recent
      orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      
      res.json({
        success: true,
        count: orders.length,
        data: orders,
        message: `Generated ${orders.length} recent Indian orders with fixed prices`
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        message: 'Error generating recent orders'
      })
    }
  })

  // Route: /api/v2/fake-orders/test-prices (for debugging)
  router.get('/test-prices', (req, res) => {
    try {
      const testProducts = Array.from({ length: 20 }, () => {
        const product = generateIndianProduct()
        return {
          name: product.name,
          price: product.price,
          quantity: product.quantity,
          total: product.price * product.quantity
        }
      })
      
      res.json({
        success: true,
        message: 'Test prices - all should be fixed values',
        products: testProducts,
        availableProducts: indianProducts
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        message: 'Error testing prices'
      })
    }
  })

export default router