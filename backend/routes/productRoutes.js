const express=require("express");

const router=express.Router();

const {protect}=require("../middleware/authMiddleware");
const {admin}=require("../middleware/adminMiddleware");
const {getProducts,getProductById,createProduct,updateProduct,deleteProduct,createProductReview,getUserReviews}=require("../controller/productController.js");
const multer=require("multer");
const upload=multer({ dest: "uploads/" });
// user reviews
router.route("/user/reviews").get(protect, getUserReviews);
//all products
router.route("/").get(getProducts).post(protect,admin, upload.single("image"), createProduct);
//specific product
router.route("/:id").get(getProductById).put(protect,admin,upload.single("image"), updateProduct).delete(protect,admin,deleteProduct);
router.route("/:id/reviews").post(protect, createProductReview);

module.exports=router;