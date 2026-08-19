const mongoose = require('mongoose');
const dotenv = require('dotenv');
const axios = require('axios');
const Product = require('./model/Product');
const connectDB = require('./config/db');

dotenv.config();

const seedProducts = async () => {
  try {
    await connectDB();
    console.log('Connected to DB, clearing existing products...');
    
    // Clear existing products so we don't have duplicates from previous runs
    await Product.deleteMany({});
    
    console.log('Fetching products from external API...');
    let allProducts = [];
    
    const limit = 50;
    let skip = 0;
    let total = 100; 
    
    while (skip < total) {
      const response = await axios.get(`https://dummyjson.com/products?limit=${limit}&skip=${skip}`);
      total = response.data.total; 
      
      const fetchedProducts = response.data.products.map(p => ({
        name: p.title,
        description: p.description,
        price: p.price,
        category: p.category,
        stock: p.stock > 0 ? p.stock : Math.floor(Math.random() * 100) + 10,
        imageUrls: p.images[0] || p.thumbnail, 
      }));
      
      allProducts = [...allProducts, ...fetchedProducts];
      skip += limit;
      console.log(`Fetched ${allProducts.length} / ${total} products...`);
    }

    console.log('Duplicating to reach 1000+ products with realistic variations...');
    let expandedProducts = [...allProducts];
    
    const modifiers = ["Pro", "Max", "Lite", "Ultra", "Plus", "Edition", "Series X", "Gen 2", "Premium", "Essential"];
    
    const dummyNames = ["John Doe", "Jane Smith", "Michael Johnson", "Emily Davis", "Chris Brown", "Jessica Wilson"];
    const dummyComments = [
      "Great product, highly recommend!",
      "Quality is decent for the price.",
      "Absolutely love this! Exceeded my expectations.",
      "Good, but shipping took a while.",
      "Not bad, but I've seen better.",
      "Fantastic! Will buy again."
    ];

    // Generate ~1000 products by duplicating the base list
    for (let i = 0; i < 5; i++) {
        const copies = allProducts.map(p => {
            const mod = modifiers[Math.floor(Math.random() * modifiers.length)];
            
            const variation = (Math.random() * 0.40) - 0.15; 
            let newPrice = p.price * (1 + variation);
            
            if (newPrice > 100) {
              newPrice = Math.floor(newPrice / 10) * 10 - 0.01;
            } else {
              newPrice = Math.floor(newPrice) + 0.99;
            }
            if (newPrice <= 0) newPrice = 9.99;

            // Generate 1 to 4 random reviews
            const numReviews = Math.floor(Math.random() * 4) + 1;
            const reviews = [];
            let totalRating = 0;

            for(let r=0; r<numReviews; r++) {
              const rating = Math.floor(Math.random() * 2) + 4; // 4 or 5 stars mostly
              totalRating += rating;
              reviews.push({
                name: dummyNames[Math.floor(Math.random() * dummyNames.length)],
                rating,
                comment: dummyComments[Math.floor(Math.random() * dummyComments.length)]
              });
            }

            const avgRating = Number((totalRating / numReviews).toFixed(1));

            return {
              ...p,
              name: `${p.name} ${mod}`,
              price: newPrice,
              stock: Math.floor(Math.random() * 200) + 5,
              reviews,
              rating: avgRating,
              numReviews
            };
        });
        expandedProducts = [...expandedProducts, ...copies];
    }

    console.log(`Inserting ${expandedProducts.length} products into the database...`);
    
    await Product.insertMany(expandedProducts);
    
    console.log(`Successfully seeded ${expandedProducts.length} products with realistic prices!`);
    process.exit();
  } catch (error) {
    console.error('Error seeding products:', error);
    process.exit(1);
  }
};

seedProducts();
