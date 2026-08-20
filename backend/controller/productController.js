const Product=require("../model/Product");
const cloudinary=require("../config/cloudinary");
const getProducts=async(req,res)=>{
    try{
        const products=await Product.find({});
        res.status(200).json(products);
    } catch(error){
        console.error("getProducts error:", error.message);
        res.status(500).json({ message: "Failed to fetch products", error: error.message });
    }
};
const getProductById=async(req,res)=>{
    try{    
        const product=await Product.findById(req.params.id);
        if(product){
            res.status(200).json(product);
        } else {
            res.status(404).json({ message: "Product not found" });
        }
    } catch(error){
        res.status(500).json({ message: "Server error" });
    }
};
const createProduct=async(req,res)=>{
    try{
        const {name,description,price,category,stock}=req.body;
        let imageUrls="";
        if(req.file){
            const result=await cloudinary.uploader.upload(req.file.path);
            console.log("Cloudinary upload result:", result);
            imageUrls=result.secure_url;
        }
        const product=await Product.create({
            name,
            description,
            price,
            category,
            imageUrls,
            stock,
        });
        res.status(201).json(product);
    } catch(error){
        console.error("createProduct error:", error.message);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
const updateProduct=async(req,res)=>{
    try{
        const {name,description,price,category,stock}=req.body;
        const product=await Product.findById(req.params.id);
        if(product){
            product.name=name || product.name;
            product.description=description || product.description;
            product.price=price || product.price;
            product.category=category || product.category;
            product.stock=stock || product.stock;
            if(req.file){
                const result=await cloudinary.uploader.upload(req.file.path);
                console.log("Cloudinary upload result:", result);
                product.imageUrls=result.secure_url;
            }
            const updatedProduct=await product.save();
            res.status(200).json(updatedProduct);
        } else {
            res.status(404).json({ message: "Product not found" });
        }
    } catch(error){
        console.error("updateProduct error:", error.message);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};
const deleteProduct=async(req,res)=>{
    try{
        const product=await Product.findById(req.params.id);
        if(product){
            await product.deleteOne();
            res.status(200).json({ message: "Product deleted successfully..." });
        } else {
            res.status(404).json({ message: "Product not found" });
        }
    } catch(error){
        console.error("deleteProduct error:", error.message);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const createProductReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const product = await Product.findById(req.params.id);

        if (product) {
            const alreadyReviewed = product.reviews.find(
                (r) => r.user.toString() === req.user._id.toString()
            );

            if (alreadyReviewed) {
                return res.status(400).json({ message: "Product already reviewed" });
            }

            const review = {
                name: req.user.name,
                rating: Number(rating),
                comment,
                user: req.user._id,
            };

            product.reviews.push(review);
            product.numReviews = product.reviews.length;
            product.rating = product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length;

            await product.save();
            res.status(201).json({ message: "Review added" });
        } else {
            res.status(404).json({ message: "Product not found" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const getUserReviews = async (req, res) => {
    try {
        const products = await Product.find({ "reviews.user": req.user._id });
        const userReviews = [];
        products.forEach(product => {
            const review = product.reviews.find(r => r.user.toString() === req.user._id.toString());
            if (review) {
                userReviews.push({
                    _id: review._id,
                    productId: product._id,
                    productName: product.name,
                    productImage: product.imageUrls || product.imageUrl || product.image || "https://via.placeholder.com/50",
                    rating: review.rating,
                    comment: review.comment,
                    createdAt: review.createdAt
                });
            }
        });
        res.json(userReviews);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct, createProductReview, getUserReviews };