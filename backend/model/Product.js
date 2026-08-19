const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
    name: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: false, // Optional for dummy data, required if we build real review adding
        ref: "User",
    },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
    },
    description:{
        type:String,
        required:true,
    },  
    price:{
        type:Number,
        required:true,
    },
    category:{
        type:String,
        required:true,
    },
    imageUrls:{
        type:String,
        required:true
    },
    stock:{
        type:Number,
        required:true,
    },
    rating:{
        type:Number,
        default:0
    },
    numReviews:{
        type:Number,
        default:0
    },
    reviews: [reviewSchema],
    createdAt:{
        type:Date,
        default:Date.now,
    }
});

const Product = mongoose.model("Product", productSchema);
module.exports = Product;