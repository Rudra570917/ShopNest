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

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };