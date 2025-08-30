const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const dotenv = require("dotenv");
const cloudinary = require("cloudinary").v2;
const auth = require("./middleware/auth");

// Global error handling
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥');
  console.error(err.name, err.message);
  console.error(err.stack);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥');
  console.error(err.name, err.message);
  if (err.stack) console.error(err.stack);
  process.exit(1);
});

const Product = require("./models/Product");
const User = require("./models/User");
const authRoutes = require("./authRoutes/authRoutes");
const googleAuthRoutes = require("./authRoutes/googleAuthRoutes");
const phoneAuthRoutes = require("./authRoutes/phoneAuthRoutes");
const chatRoutes = require("./chatRoutes/chatRoutes");
const profileRoutes = require("./profileRoutes/profileRoutes");
const promotionRoutes = require("./profileRoutes/promotionRoutes");
const Wishlist = require("./models/Wishlist");

const axios = require('axios');
require('dotenv').config();

dotenv.config();

const app = express();

// ✅ Proper CORS Configuration
app.use(cors({ origin: "https://www.retrendonline.in", credentials: true }));

app.use(bodyParser.json());

// ✅ Cloudinary Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ✅ MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to database!"))
  .catch((error) => {
    console.log("Connection failed!", error);
  });

// ✅ Routes
app.use("/", authRoutes);
app.use("/", googleAuthRoutes);
app.use("/", phoneAuthRoutes);
app.use("/", profileRoutes);
app.use("/", chatRoutes);
app.use("/", promotionRoutes);

// ✅ Get User Profile
app.get("/user/profile", auth, async (req, res) => {
  try {
    const user = await User.findOne({ email: req.user.userEmail });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      picture: user.picture,
      phonenumber: user.phonenumber
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Get Current User ID
app.get("/user/current", auth, async (req, res) => {
  try {
    const user = await User.findOne({ email: req.user.userEmail });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json({
      _id: user._id,
      email: user.email
    });
  } catch (error) {
    console.error("Error fetching current user:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Test endpoint to verify server is working
app.get("/test", (req, res) => {
  res.json({ message: "Server is running!", timestamp: new Date().toISOString() });
});

// ✅ Test PUT endpoint
app.put("/test-put", (req, res) => {
  res.json({ 
    message: "PUT endpoint is working!", 
    receivedData: req.body,
    timestamp: new Date().toISOString() 
  });
});

// ✅ Update User Phone Number (for testing)
app.post("/user/update-phone", auth, async (req, res) => {
  try {
    const { phonenumber } = req.body;
    console.log("Updating phone number for user:", req.user.userEmail, "to:", phonenumber);
    
    const user = await User.findOneAndUpdate(
      { email: req.user.userEmail },
      { phonenumber: phonenumber },
      { new: true }
    );
    
    if (!user) {
      console.log("User not found for email:", req.user.userEmail);
      return res.status(404).json({ message: "User not found" });
    }
    
    console.log("Successfully updated user phone number:", user.phonenumber);
    console.log("Full user object:", user);
    res.json({ message: "Phone number updated successfully", phonenumber: user.phonenumber });
  } catch (error) {
    console.error("Error updating phone number:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Force Set Phone Number (for immediate testing)
app.post("/user/force-set-phone", auth, async (req, res) => {
  try {
    const phoneNumber = "9014798713";
    console.log("Force setting phone number for user:", req.user.userEmail);
    
    const user = await User.findOneAndUpdate(
      { email: req.user.userEmail },
      { phonenumber: phoneNumber },
      { new: true, upsert: false }
    );
    
    if (!user) {
      console.log("User not found for email:", req.user.userEmail);
      return res.status(404).json({ message: "User not found" });
    }
    
    console.log("Force set phone number result:", user.phonenumber);
    res.json({ 
      message: "Phone number force set successfully", 
      phonenumber: user.phonenumber,
      user: user 
    });
  } catch (error) {
    console.error("Error force setting phone number:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Preview Ad (Logged In User)
// Note: backend returns ownerphone only when showMobileNumber=true; otherwise it's redacted here
app.post("/previewad/:id", auth, async (req, res) => {
  try {
    const productId = req.params.id;
    console.log("=== PREVIEW AD REQUEST (LOGGED IN) ===");
    console.log("Product ID:", productId);
    console.log("User email:", req.user.userEmail);
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    console.log("=== PREVIEW AD PRODUCT DATA ===");
    console.log("Product ownerphone:", product.ownerphone);
    console.log("Product showMobileNumber:", product.showMobileNumber);
    console.log("Product showMobileNumber type:", typeof product.showMobileNumber);
    
    // Check if the current user owns this product
    console.log("=== OWNERSHIP CHECK DEBUG ===");
    console.log("Product owneremail:", product.owneremail);
    console.log("Product useremail:", product.useremail);
    console.log("Current user email:", req.user.userEmail);
    console.log("Current user ID:", req.user.userId);
    
    // Check ownership using the correct field
    const isOwner = product.useremail === req.user.userEmail;
    console.log("Is owner result:", isOwner);
    
    // Get user details for join date
    const userDetails = await User.findOne({ email: product.useremail });
    
    // Redact phone if seller chose to hide it
    const productSafe = product.toObject();
    if (!productSafe.showMobileNumber) {
      productSafe.ownerphone = undefined;
    }

    res.json({
      own: isOwner,
      product: productSafe,
      userDetails: userDetails
    });
  } catch (error) {
    console.error("Error in preview ad (logged in):", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Preview Ad (Not Logged In User)
app.post("/previewad/notloggedin/:id", async (req, res) => {
  try {
    const productId = req.params.id;
    console.log("=== PREVIEW AD REQUEST (NOT LOGGED IN) ===");
    console.log("Product ID:", productId);
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    console.log("=== PREVIEW AD PRODUCT DATA (NOT LOGGED IN) ===");
    console.log("Product ownerphone:", product.ownerphone);
    console.log("Product showMobileNumber:", product.showMobileNumber);
    console.log("Product showMobileNumber type:", typeof product.showMobileNumber);
    
    // Get user details for join date
    const userDetails = await User.findOne({ email: product.owneremail });
    
    // Redact phone for non-authenticated preview regardless, to force button flow on frontend
    const productPublic = product.toObject();
    productPublic.ownerphone = undefined;

    res.json({
      own: false,
      product: productPublic,
      userDetails: userDetails
    });
  } catch (error) {
    console.error("Error in preview ad (not logged in):", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Reveal Phone Number for a Product (Authenticated only)
app.get("/product/:id/phone", auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (!product.showMobileNumber) {
      return res.status(403).json({ message: "Seller chose not to show phone number" });
    }

    // Optionally ensure phone exists
    if (!product.ownerphone) {
      return res.status(404).json({ message: "Phone number not available" });
    }

    return res.json({ phone: product.ownerphone });
  } catch (err) {
    console.error("Error revealing phone number:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

// ✅ Add Product
app.post("/add_product", auth, async (req, res) => {
  try {
    console.log("==== ADD PRODUCT REQUEST RECEIVED ====");
    console.log("User email:", req.user.userEmail);
    console.log("Title:", req.body.title);
    console.log("=== PHONE NUMBER DEBUG ===");
    console.log("Phone received from frontend:", req.body.phone);
    console.log("Phone type:", typeof req.body.phone);
    console.log("Show mobile number received:", req.body.showMobileNumber);
    console.log("Show mobile number type:", typeof req.body.showMobileNumber);
    
    // Determine the phone number to use
    // Respect seller choice: only store phone if they opted to show it and it looks valid
    const normalizePhone = (p) => (p || "").replace(/\s+/g, "");
    let finalPhone = "";
    let showMobile = false;

    if (req.body.showMobileNumber) {
      const candidate = normalizePhone(req.body.phone);
      if (/^[0-9]{10}$/.test(candidate)) {
        finalPhone = candidate;
        showMobile = true;
      } else {
        return res.status(400).json({ error: "Invalid phone number provided" });
      }
    }

    console.log("=== FINAL VALUES TO SAVE ===");
    console.log("Final phone number:", finalPhone);
    console.log("Final showMobileNumber:", showMobile);
    console.log("Final showMobileNumber type:", typeof showMobile);
    console.log("Received property data type:", typeof req.body.propertyData);
    console.log("Received property data stringified:", JSON.stringify(req.body.propertyData, null, 2));
    console.log("Received job data type:", typeof req.body.jobData);
    console.log("Received job data stringified:", JSON.stringify(req.body.jobData, null, 2));
    console.log("Received vehicle data type:", typeof req.body.vehicleData);
    console.log("Received vehicle data stringified:", JSON.stringify(req.body.vehicleData, null, 2));
    
    // Extra validation for property data
    let propertyData = req.body.propertyData;
    
    // Ensure propertyData is not undefined or null
    if (!propertyData) {
      console.log("Property data is missing, initializing empty object");
      propertyData = {};
    }
    
    // If it's a string, try to parse it
    if (typeof propertyData === 'string') {
      try {
        propertyData = JSON.parse(propertyData);
        console.log("Parsed property data from string:", propertyData);
      } catch (error) {
        console.error("Failed to parse propertyData string:", error);
        propertyData = {};
      }
    }
    
    // Final check to ensure it's a valid object
    if (typeof propertyData !== 'object' || Array.isArray(propertyData)) {
      console.error("Property data is not a valid object, type:", typeof propertyData);
      propertyData = {};
    }
    
    // Process job data the same way
    let jobData = req.body.jobData;
    console.log("Received job data type:", typeof jobData);
    console.log("Received job data stringified:", JSON.stringify(jobData, null, 2));
    
    // Ensure jobData is not undefined or null
    if (!jobData) {
      console.log("Job data is missing, initializing empty object");
      jobData = {};
    }
    
    // If it's a string, try to parse it
    if (typeof jobData === 'string') {
      try {
        jobData = JSON.parse(jobData);
        console.log("Parsed job data from string:", jobData);
      } catch (error) {
        console.error("Failed to parse jobData string:", error);
        jobData = {};
      }
    }
    
    // Final check to ensure it's a valid object
    if (typeof jobData !== 'object' || Array.isArray(jobData)) {
      console.error("Job data is not a valid object, type:", typeof jobData);
      jobData = {};
    }
    
    // For non-job categories, make sure we don't enforce job data validation
    if (req.body.catagory !== "Jobs" && !(req.body.subcatagory && req.body.subcatagory.toLowerCase().includes("job"))) {
      console.log("Non-job category detected, setting minimal job data");
      // For non-job categories, just set minimal required fields to pass validation
      jobData = {
        jobRole: req.body.title || "Product Title",
        jobCategory: req.body.subcatagory || "General",
        jobLocation: "",
        companyName: req.body.name || "",
        positionType: "Full-time",
        salaryPeriod: "Monthly",
        salaryFrom: "",
        salaryTo: "",
        educationRequired: "Any",
        experienceRequired: "Fresher",
        skills: "",
        openings: "1"
      };
    }
    // Only validate required job fields if it's a job listing
    else if (req.body.catagory === "Jobs" || (req.body.subcatagory && req.body.subcatagory.toLowerCase().includes("job"))) {
      if (!jobData.jobRole || !jobData.jobCategory) {
        // Populate required job data from product details
        jobData.jobRole = jobData.jobRole || req.body.title || '';
        jobData.jobCategory = jobData.jobCategory || req.body.subcatagory || '';
        
        // Extract location data more safely
        let locationText = '';
        if (req.body.address) {
          if (Array.isArray(req.body.address) && req.body.address.length > 0) {
            if (typeof req.body.address[0] === 'object') {
              locationText = `${req.body.address[0].city || ''}, ${req.body.address[0].state || ''}`.trim();
            } else if (typeof req.body.address[0] === 'string') {
              locationText = req.body.address[0];
            }
          } else if (typeof req.body.address === 'string') {
            locationText = req.body.address;
          }
        }
        
        jobData.jobLocation = jobData.jobLocation || locationText || '';
        jobData.companyName = jobData.companyName || req.body.name || '';
        jobData.salaryFrom = jobData.salaryFrom || req.body.price || '';
        
        console.log("Auto-populated job data for job listing:", jobData);
      }
    }
    
    // Create product with validated property and job data
    console.log("=== PRICE DEBUG ===");
    console.log("Price received from frontend:", req.body.price);
    console.log("Price type:", typeof req.body.price);
    console.log("Price value:", req.body.price);
    
    const product = new Product({
      useremail: req.user.userEmail,
      title: req.body.title,
      description: req.body.description,
      address: req.body.address,
      price: req.body.price,
      owner: req.body.name,
      ownerpicture: req.body.image,
      ownerphone: finalPhone, // Use the determined phone number
      showMobileNumber: showMobile, // Use the determined boolean value
      catagory: req.body.catagory,
      subcatagory: req.body.subcatagory,
      vehicleData: req.body.vehicleData,
      categoryData: req.body.categoryData,
      propertyData: propertyData, // Use the validated property data
      jobData: jobData, // Use the validated job data
    });
    
    console.log("Product price before save:", product.price);
    console.log("Product price type before save:", typeof product.price);

    for (let i = 0; i < req.body.uploadedFiles.length && i < 20; i++) {
      const fieldName = `productpic${i + 1}`;
      product[fieldName] = req.body.uploadedFiles[i];
    }

    console.log("Created product with property data type:", typeof product.propertyData);
    console.log("Created product with property data keys:", 
      Object.keys(product.propertyData || {}));
    console.log("Created product with property data stringified:", 
      JSON.stringify(product.propertyData, null, 2));
    console.log("=== PRODUCT CREATION DEBUG ===");
    console.log("Product ownerphone:", product.ownerphone);
    console.log("Product showMobileNumber:", product.showMobileNumber);
    console.log("Product showMobileNumber type:", typeof product.showMobileNumber);
    console.log("Product object before save:", JSON.stringify({
      ownerphone: product.ownerphone,
      showMobileNumber: product.showMobileNumber,
      owner: product.owner,
      title: product.title
    }, null, 2));
    
    // Save the product
    try {
      console.log("Attempting to save product...");
      const savedProduct = await product.save();
      console.log("Product saved successfully!");
      
      console.log("=== PRODUCT SAVED SUCCESSFULLY ===");
      console.log("Saved product ID:", savedProduct._id.toString());
      console.log("Saved price:", savedProduct.price);
      console.log("Saved price type:", typeof savedProduct.price);
      console.log("Saved ownerphone:", savedProduct.ownerphone);
      console.log("Saved showMobileNumber:", savedProduct.showMobileNumber);
      console.log("Saved showMobileNumber type:", typeof savedProduct.showMobileNumber);
      
      // Immediately fetch the saved product to verify it's in the database
      const verifyProduct = await Product.findById(savedProduct._id);
      console.log("=== DATABASE VERIFICATION ===");
      console.log("DB price:", verifyProduct.price);
      console.log("DB price type:", typeof verifyProduct.price);
      console.log("DB ownerphone:", verifyProduct.ownerphone);
      console.log("DB showMobileNumber:", verifyProduct.showMobileNumber);
      console.log("DB showMobileNumber type:", typeof verifyProduct.showMobileNumber);
      
      console.log("Property data type in saved product:", typeof savedProduct.propertyData);
      console.log("Property data keys in saved product:", 
        Object.keys(savedProduct.propertyData || {}));
      console.log("Property data in saved product:", 
        JSON.stringify(savedProduct.propertyData, null, 2));
      
      // Return the product ID for confirmation
      res.status(200).json({
        message: "The product has been saved successfully.",
        productId: savedProduct._id.toString()
      });
    } catch (saveErr) {
      console.log("Error during product.save():", saveErr);
      console.log("Error type:", saveErr.name);
      console.log("Error message:", saveErr.message);
      if (saveErr.errors) {
        console.log("Validation errors:");
        Object.keys(saveErr.errors).forEach(field => {
          console.log(`Field ${field}:`, saveErr.errors[field].message);
        });
      }
      throw saveErr; // Re-throw to be caught by the outer catch block
    }
  } catch (err) {
    console.log("Error saving product:", err);
    // Add detailed error logging
    console.log("Error type:", err.name);
    console.log("Error message:", err.message);
    if (err.stack) {
      console.log("Error stack:", err.stack);
    }
    if (err.errors) {
      console.log("Validation errors:");
      for (const field in err.errors) {
        console.log(`Field ${field}:`, err.errors[field].message);
      }
    }
    
    res.status(500).json({
      error: "Failed to save the product.",
      details: err.message,
      validationErrors: err.errors ? Object.keys(err.errors).map(field => ({
        field,
        message: err.errors[field].message
      })) : null
    });
  }
});

// ✅ Get User's Ads
app.get("/myads_view", auth, async (req, res) => {
  try {
    const products = await Product.find({ useremail: req.user.userEmail });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// ✅ Delete User's Ads
app.delete("/myads_delete/:id", auth, async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      useremail: req.user.userEmail,
    });

    if (!product) {
      return res.status(404).send({ error: "Product not found" });
    }

    if (product.ownerpicture) {
      const publicId = product.ownerpicture.match(/\/v\d+\/(\S+)\.\w+/)[1];
      await cloudinary.uploader.destroy(publicId);
    }

    for (let i = 1; i <= 20; i++) {
      const productPic = `productpic${i}`;
      if (product[productPic]) {
        const publicId = product[productPic].match(/\/v\d+\/(\S+)\.\w+/)[1];
        await cloudinary.uploader.destroy(publicId);
      }
    }

    res.send(product);
  } catch (error) {
    console.log(error);
    res.status(500).send({ error: "Server Error" });
  }
});

// ✅ Preview Ad (Logged-in Users)
app.post("/previewad/:id", auth, async (req, res) => {
  try {
    console.log("Finding product with ID:", req.params.id);
    const product = await Product.findById(req.params.id);
    if (!product) {
      console.log("Product not found with ID:", req.params.id);
      return res.status(404).send({ error: "Product not found" });
    }

    console.log("Preview ad - product found with ID:", req.params.id);
    console.log("Property data type in product:", typeof product.propertyData);
    console.log("Property data stringified in product:", 
      JSON.stringify(product.propertyData, null, 2));
    console.log("Owner phone:", product.ownerphone);
    console.log("Show mobile number:", product.showMobileNumber);
    
    res.send({ product, own: product.useremail === req.user.userEmail });
  } catch (error) {
    console.error("Error in preview ad:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Preview Ad (Not Logged-in Users)
app.post("/previewad/notloggedin/:id", async (req, res) => {
  try {
    console.log("Finding product with ID (not logged in):", req.params.id);
    const product = await Product.findById(req.params.id);
    if (!product) {
      console.log("Product not found with ID (not logged in):", req.params.id);
      return res.status(404).send({ error: "Product not found" });
    }

    console.log("Preview ad (not logged in) - product found with ID:", req.params.id);
    console.log("Property data type in product:", typeof product.propertyData);
    console.log("Property data stringified in product:", 
      JSON.stringify(product.propertyData, null, 2));
    console.log("Owner phone:", product.ownerphone);
    console.log("Show mobile number:", product.showMobileNumber);
    
    res.send({ product });
  } catch (error) {
    console.error("Error in preview ad (not logged in):", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Get All Products
app.get("/getProducts", async (req, res) => {
  try {
    // Get current date to check for expired promotions
    const currentDate = new Date();
    
    // Find products with expired promotions and update them
    await Product.updateMany(
      { 
        isPromoted: true,
        promotionEndDate: { $lt: currentDate }
      },
      {
        $set: { isPromoted: false }
      }
    );
    
    // Get all products, sorting promoted ones first
    const products = await Product.find().sort({ isPromoted: -1, createdAt: -1 });
    res.status(200).send(products);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// ✅ Get Products by Category
app.get("/getProductsbyCategory/:category", async (req, res) => {
  try {
    const { category } = req.params;
    const products = await Product.find({
      $or: [{ catagory: category }, { subcatagory: category }],
    });
    res.status(200).send(products);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// ✅ Search Products
app.get("/search", async (req, res) => {
  try {
    const { q } = req.query;
    const products = await Product.find({ title: { $regex: q, $options: "i" } });
    res.status(200).send(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// ✅ Get Products by Email
app.get("/getProductsbyemail", async (req, res) => {
  try {
    const { useremail } = req.query;
    const products = await Product.find({ useremail });
    res.status(200).send(products);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Update product promotion status (client-side only approach)
app.post("/update-promotion-status", auth, async (req, res) => {
  try {
    console.log("Updating promotion status for product:", req.body.productId);
    const { productId } = req.body;
    
    if (!productId) {
      console.error("Product ID is missing in the request");
      return res.status(400).json({ message: 'Product ID is required' });
    }
    
    // Check if product exists and belongs to the user
    const product = await Product.findOne({ 
      _id: productId,
      useremail: req.user.userEmail
    });
    
    if (!product) {
      console.error("Product not found or does not belong to user:", productId, req.user.userEmail);
      return res.status(404).json({ message: 'Product not found or you do not own this product' });
    }
    
    console.log("Found product:", product.title);
    
    // Update the product with promotion details
    const currentDate = new Date();
    const promotionEndDate = new Date();
    promotionEndDate.setDate(currentDate.getDate() + 30); // 30 days promotion
    
    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      {
        isPromoted: true,
        promotionStartDate: currentDate,
        promotionEndDate: promotionEndDate,
      },
      { new: true }
    );
    
    console.log("Product promotion status updated successfully:", updatedProduct.title);
    
    res.status(200).json({
      success: true,
      message: 'Product promotion status updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    console.error('Error updating promotion status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ✅ Add to Wishlist
app.post("/wishlist/add", auth, async (req, res) => {
  try {
    const { productId } = req.body;
    
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    // Check if already in wishlist
    const existingWishlistItem = await Wishlist.findOne({
      useremail: req.user.userEmail,
      productId
    });
    
    if (existingWishlistItem) {
      return res.status(400).json({ message: "Product already in wishlist" });
    }
    
    // Create new wishlist entry
    const wishlistItem = new Wishlist({
      useremail: req.user.userEmail,
      productId
    });
    
    await wishlistItem.save();
    res.status(200).json({ message: "Added to wishlist successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Get all wishlist items for a user
app.get("/wishlist", auth, async (req, res) => {
  try {
    // Find all wishlist items for the user
    const wishlistItems = await Wishlist.find({
      useremail: req.user.userEmail
    }).populate('productId'); // This will populate the product details
    
    res.status(200).json(wishlistItems);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Check if a product is in the user's wishlist
app.get("/wishlist/check/:productId", auth, async (req, res) => {
  try {
    const { productId } = req.params;
    
    // Check if the product exists in the user's wishlist
    const wishlistItem = await Wishlist.findOne({
      useremail: req.user.userEmail,
      productId
    });
    
    res.status(200).json({ inWishlist: !!wishlistItem });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Remove from wishlist
app.delete("/wishlist/remove/:productId", auth, async (req, res) => {
  try {
    const { productId } = req.params;
    
    // Delete the wishlist item
    await Wishlist.findOneAndDelete({
      useremail: req.user.userEmail,
      productId
    });
    
    res.status(200).json({ message: "Removed from wishlist successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Update Product
app.post("/updateproduct/:id", auth, async (req, res) => {
  try {
    console.log("Attempting to update product:", req.params.id);
    console.log("Update data received:", JSON.stringify(req.body, null, 2));
    
    // Validate the product belongs to the user
    const product = await Product.findOne({
      _id: req.params.id,
      useremail: req.user.userEmail
    });
    
    if (!product) {
      console.error("Product not found or does not belong to user");
      return res.status(404).json({ message: 'Product not found or you do not own this product' });
    }
    
    // Process job data if provided
    if (req.body.jobData) {
      console.log("Processing job data update:", typeof req.body.jobData);
      console.log("Job data content:", JSON.stringify(req.body.jobData, null, 2));
      
      let jobData = req.body.jobData;
      
      // If it's a string, try to parse it
      if (typeof jobData === 'string') {
        try {
          jobData = JSON.parse(jobData);
          console.log("Parsed job data from string:", jobData);
        } catch (error) {
          console.error("Failed to parse jobData string:", error);
          return res.status(400).json({ message: 'Invalid job data format' });
        }
      }
      
      // Final check to ensure it's a valid object
      if (typeof jobData !== 'object' || Array.isArray(jobData)) {
        console.error("Job data is not a valid object, type:", typeof jobData);
        return res.status(400).json({ message: 'Invalid job data format' });
      }
      
      // Validate job data against the schema
      const validJobDataFields = [
        'jobRole', 'jobCategory', 'companyName', 'positionType', 
        'salaryPeriod', 'salaryFrom', 'salaryTo', 'educationRequired', 
        'experienceRequired', 'jobLocation', 'skills', 'openings'
      ];
      
      // Filter and sanitize job data
      const sanitizedJobData = {};
      validJobDataFields.forEach(field => {
        if (jobData[field] !== undefined) {
          sanitizedJobData[field] = String(jobData[field] || '');
        } else {
          // Set default values for missing fields
          switch (field) {
            case 'positionType':
              sanitizedJobData[field] = 'Full-time';
              break;
            case 'salaryPeriod':
              sanitizedJobData[field] = 'Monthly';
              break;
            case 'educationRequired':
              sanitizedJobData[field] = 'Any';
              break;
            case 'experienceRequired':
              sanitizedJobData[field] = 'Fresher';
              break;
            case 'openings':
              sanitizedJobData[field] = '1';
              break;
            default:
              sanitizedJobData[field] = '';
          }
        }
      });
      
      // If job role or category is missing, populate from product data
      if (!sanitizedJobData.jobRole) sanitizedJobData.jobRole = product.title || '';
      if (!sanitizedJobData.jobCategory) sanitizedJobData.jobCategory = product.subcatagory || '';
      if (!sanitizedJobData.companyName) sanitizedJobData.companyName = product.owner || '';
      if (!sanitizedJobData.salaryFrom && product.price) sanitizedJobData.salaryFrom = product.price;
      
      // Check if this is specifically a job posting
      if (product.catagory === "Jobs" || (product.subcatagory && product.subcatagory.toLowerCase().includes("job"))) {
        // Ensure required fields are present for job postings
        if (!sanitizedJobData.jobRole) {
          sanitizedJobData.jobRole = product.title || "Job Title";
        }
        if (!sanitizedJobData.jobCategory) {
          sanitizedJobData.jobCategory = product.subcatagory || "Data entry & Back office";
        }
        if (!sanitizedJobData.jobLocation) {
          sanitizedJobData.jobLocation = (product.address && product.address[0] && typeof product.address[0] === 'object')
            ? `${product.address[0].city || ""}, ${product.address[0].state || ""}` 
            : "";
        }
      }
      
      console.log("Final sanitized job data:", sanitizedJobData);
      
      // Update product with new job data
      product.jobData = sanitizedJobData;
      console.log("Job data updated:", sanitizedJobData);
    }
    
    // Update other fields if provided
    if (req.body.title) product.title = req.body.title;
    if (req.body.description) product.description = req.body.description;
    if (req.body.price) product.price = req.body.price;
    if (req.body.address) product.address = req.body.address;
    if (req.body.propertyData) product.propertyData = req.body.propertyData;
    if (req.body.vehicleData) product.vehicleData = req.body.vehicleData;
    if (req.body.categoryData) product.categoryData = req.body.categoryData;
    
    // Save the updated product
    await product.save();
    console.log("Product updated successfully:", product._id);
    
    res.status(200).json({
      message: 'Product updated successfully',
      product: {
        id: product._id,
        title: product.title,
        description: product.description,
        price: product.price,
        jobData: product.jobData
      }
    });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ✅ Update Ad (PUT /api/ads/:id)
app.put("/api/ads/:id", auth, async (req, res) => {
  try {
    console.log("=== PUT /api/ads/:id ENDPOINT REACHED ===");
    const productId = req.params.id;
    const updateData = req.body;
    
    console.log("=== UPDATE AD REQUEST ===");
    console.log("Product ID:", productId);
    console.log("User email:", req.user.userEmail);
    console.log("Update data:", JSON.stringify(updateData, null, 2));
    console.log("=== AFTER UPDATE DATA LOGGING ===");
    
    // Validate the product belongs to the user
    console.log("=== ABOUT TO VALIDATE PRODUCT ===");
    const product = await Product.findOne({
      _id: productId,
      useremail: req.user.userEmail
    });
    
    if (!product) {
      console.error("Product not found or does not belong to user");
      return res.status(404).json({ message: 'Product not found or you do not own this product' });
    }
    console.log("=== PRODUCT VALIDATION PASSED ===");
    
    // Update allowed fields
    const allowedFields = [
      'title', 'description', 'price', 'address', 'subcatagory',
      'propertyData', 'vehicleData', 'categoryData', 'jobData',
      'ownerphone', 'showMobileNumber'
    ];
    
    // Update only allowed fields
    console.log("=== ABOUT TO START MOBILE NUMBER UPDATE ===");
    console.log("=== MOBILE NUMBER UPDATE DEBUG START ===");
    console.log("updateData received:", JSON.stringify(updateData, null, 2));
    console.log("updateData.ownerphone:", updateData.ownerphone);
    console.log("updateData.showMobileNumber:", updateData.showMobileNumber);
    console.log("Before update - product.ownerphone:", product.ownerphone);
    console.log("Before update - product.showMobileNumber:", product.showMobileNumber);
    
    // Handle mobile number fields like in original posting
    let finalPhone = "";
    let showMobile = false;
    
    console.log("=== MOBILE NUMBER UPDATE LOGIC START ===");
    console.log("updateData.phone:", updateData.phone);
    console.log("updateData.ownerphone:", updateData.ownerphone);
    console.log("updateData.showMobileNumber:", updateData.showMobileNumber);
    console.log("updateData.showMobileNumber type:", typeof updateData.showMobileNumber);
    
    if (updateData.showMobileNumber) {
      const candidate = (updateData.phone || updateData.ownerphone || "").replace(/\s+/g, "");
      console.log("Phone candidate:", candidate);
      console.log("Phone candidate length:", candidate.length);
      console.log("Phone candidate regex test:", /^[0-9]{10}$/.test(candidate));
      
      if (/^[0-9]{10}$/.test(candidate)) {
        finalPhone = candidate;
        showMobile = true;
        console.log("Phone validation passed");
      } else {
        console.log("Phone validation failed");
        return res.status(400).json({ error: "Invalid phone number provided" });
      }
    } else {
      console.log("showMobileNumber is false, setting empty phone");
    }
    
    // Update the product with the determined values
    product.ownerphone = finalPhone;
    product.showMobileNumber = showMobile;
    
    console.log("=== MOBILE NUMBER UPDATE LOGIC END ===");
    console.log("Final phone determined:", finalPhone);
    console.log("Final showMobile determined:", showMobile);
    console.log("Product.ownerphone after update:", product.ownerphone);
    console.log("Product.showMobileNumber after update:", product.showMobileNumber);
    console.log("Product type:", typeof product);
    console.log("Product keys before save:", Object.keys(product.toObject()));
    console.log("=== END MOBILE NUMBER UPDATE LOGIC ===");
    
    // Update other allowed fields (excluding mobile number fields which are handled separately)
    allowedFields.forEach(field => {
      if (field !== 'ownerphone' && field !== 'showMobileNumber' && updateData[field] !== undefined) {
        product[field] = updateData[field];
        console.log(`Updated ${field}:`, updateData[field]);
      }
    });
    
    // Ensure mobile number fields are not overwritten
    console.log("=== FINAL MOBILE NUMBER CHECK ===");
    console.log("Final product.ownerphone:", product.ownerphone);
    console.log("Final product.showMobileNumber:", product.showMobileNumber);
    console.log("=== END FINAL MOBILE NUMBER CHECK ===");
    
    console.log("After update - product.ownerphone:", product.ownerphone);
    console.log("After update - product.showMobileNumber:", product.showMobileNumber);
    console.log("=== END MOBILE NUMBER UPDATE DEBUG ===");
    
    // Handle image updates separately
    console.log("=== IMAGE UPDATE DEBUG ===");
    console.log("Total images in updateData:", Object.keys(updateData).filter(key => key.startsWith('productpic')).length);
    for (let i = 1; i <= 20; i++) {
      const imageKey = `productpic${i}`;
      if (updateData[imageKey] !== undefined) {
        product[imageKey] = updateData[imageKey];
        console.log(`Updated ${imageKey}:`, updateData[imageKey]);
      }
    }
    console.log("=== END IMAGE UPDATE DEBUG ===");
    
    // Save the updated product
    console.log("=== BEFORE SAVE ===");
    console.log("Product.ownerphone before save:", product.ownerphone);
    console.log("Product.showMobileNumber before save:", product.showMobileNumber);
    
    await product.save();
    console.log("Ad updated successfully:", product._id);
    
    console.log("=== AFTER SAVE ===");
    console.log("Product.ownerphone after save:", product.ownerphone);
    console.log("Product.showMobileNumber after save:", product.showMobileNumber);
    
    // Verify the saved data
    const savedProduct = await Product.findById(product._id);
    console.log("=== SAVE VERIFICATION ===");
    console.log("Saved product.ownerphone:", savedProduct.ownerphone);
    console.log("Saved product.showMobileNumber:", savedProduct.showMobileNumber);
    console.log("Saved product type:", typeof savedProduct);
    console.log("Saved product keys:", Object.keys(savedProduct.toObject()));
    console.log("=== END SAVE VERIFICATION ===");
    
    // Build response with all image fields using savedProduct (from database)
    const responseProduct = {
      _id: savedProduct._id, // Use _id instead of id for consistency
      id: savedProduct._id,  // Keep both for compatibility
      title: savedProduct.title,
      description: savedProduct.description,
      price: savedProduct.price,
      subcatagory: savedProduct.subcatagory,
      address: savedProduct.address,
      propertyData: savedProduct.propertyData,
      vehicleData: savedProduct.vehicleData,
      categoryData: savedProduct.categoryData,
      jobData: savedProduct.jobData,
      ownerphone: savedProduct.ownerphone || "",
      showMobileNumber: Boolean(savedProduct.showMobileNumber) // Ensure boolean
    };
    
    // Add all image fields
    for (let i = 1; i <= 20; i++) {
      const imageKey = `productpic${i}`;
      if (savedProduct[imageKey]) {
        responseProduct[imageKey] = savedProduct[imageKey];
      }
    }
    
    console.log("=== BACKEND RESPONSE DEBUG ===");
    console.log("Response product:", responseProduct);
    console.log("Image fields in response:", Object.keys(responseProduct).filter(key => key.startsWith('productpic')));
    console.log("Mobile number fields in response:");
    console.log("- ownerphone:", responseProduct.ownerphone);
    console.log("- showMobileNumber:", responseProduct.showMobileNumber);
    console.log("=== END BACKEND RESPONSE DEBUG ===");
    
    res.status(200).json({
      message: 'Ad updated successfully',
      product: responseProduct
    });
  } catch (error) {
    console.error("Error updating ad:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});



// Diagnostic endpoint to check raw product data
app.get("/debug/product/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Return the raw product document
    const rawProduct = product.toObject();
    
    // Add specific diagnostics
    const diagnostics = {
      propertyDataExists: !!rawProduct.propertyData,
      propertyDataType: typeof rawProduct.propertyData,
      propertyDataKeys: rawProduct.propertyData ? Object.keys(rawProduct.propertyData) : [],
      propertyDataStringified: rawProduct.propertyData ? JSON.stringify(rawProduct.propertyData) : null,
      databaseId: rawProduct._id.toString(),
      // Mobile number specific diagnostics
      ownerphone: rawProduct.ownerphone,
      ownerphoneType: typeof rawProduct.ownerphone,
      showMobileNumber: rawProduct.showMobileNumber,
      showMobileNumberType: typeof rawProduct.showMobileNumber,
      shouldShowPhone: Boolean(rawProduct.showMobileNumber) && rawProduct.ownerphone && rawProduct.ownerphone.trim() !== "",
      // Additional debugging
      lastModified: rawProduct.updatedAt,
      createdAt: rawProduct.createdAt
    };
    
    res.json({
      diagnostics,
      rawProduct
    });
  } catch (error) {
    console.error("Error in debug endpoint:", error);
    res.status(500).json({ error: "Server error", message: error.message });
  }
});

// Modify the existing /moderate-image route
app.post('/moderate-image', async (req, res) => {
  try {
    const { image } = req.body;
    const response = await axios.post('https://api.openai.com/v1/moderations', {
      image
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const moderationResult = response.data;
    console.log("Moderation response:", moderationResult);

    if (!moderationResult || typeof moderationResult.isAppropriate === 'undefined') {
      console.error("Invalid moderation response structure:", moderationResult);
      return res.status(500).json({ error: "Unexpected moderation response" });
    }

    res.status(200).json({
      isAppropriate: moderationResult.isAppropriate,
      moderationDetails: moderationResult
    });
  } catch (error) {
    console.error('Error moderating image:', error);
    res.status(500).json({ error: 'Server error during image moderation' });
  }
});

// ✅ Start Server
const PORT = process.env.PORT || 5000;

// Add a catch-all route for debugging
app.use("*", (req, res) => {
  console.log("404 - Route not found:", req.method, req.originalUrl);
  res.status(404).json({ 
    message: "Route not found", 
    method: req.method, 
    url: req.originalUrl,
    availableRoutes: [
      "GET /test",
      "PUT /test-put",
      "GET /user/current", 
      "GET /user/profile",
      "POST /previewad/:id",
      "PUT /api/ads/:id"
    ]
  });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}!`);
  console.log("Available routes:");
  console.log("- GET /test");
  console.log("- PUT /test-put");
  console.log("- GET /user/current");
  console.log("- GET /user/profile");
  console.log("- POST /previewad/:id");
  console.log("- PUT /api/ads/:id");
});
