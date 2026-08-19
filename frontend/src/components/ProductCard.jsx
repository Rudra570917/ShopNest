import React, { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../redux/cartSlice";
import { toast } from "react-toastify";
import "../styles/productCard.css";

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();


  // Stable rating based on product ID (no random re-renders)
  const rating = useMemo(() => {
    const rawRating = Number(product?.rating);
    if (rawRating > 0) return parseFloat(rawRating.toFixed(1));
    const idStr = (product?._id || product?.id || '').toString();
    const seed = idStr.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return parseFloat((3.5 + (seed % 15) / 10).toFixed(1));
  }, [product?._id, product?.id, product?.rating]);

  // Stable review count
  const reviews = useMemo(() => {
    const rawReviews = Number(product?.numReviews);
    if (rawReviews > 0) return rawReviews;
    const idStr = (product?._id || product?.id || '').toString();
    const seed = idStr.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return (seed % 4990) + 10;
  }, [product?._id, product?.id, product?.numReviews]);

  // Stable discount percentage per product
  const discountPct = useMemo(() => {
    const idStr = (product?._id || product?.id || '').toString();
    const seed = idStr.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return [10, 15, 20, 25, 30, 35, 40][seed % 7];
  }, [product?._id, product?.id]);

  if (!product) return null;

  const numericPrice = Number(product.price) || 0;
  const originalPrice = numericPrice ? (numericPrice / (1 - discountPct / 100)) : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart({ ...product, quantity: 1 }));
    toast.success(`${product.name} added to cart!`, { autoClose: 1500 });
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart({ ...product, quantity: 1 }));
    navigate('/checkout');
  };

  const getRatingColor = (r) => {
    if (r >= 4.0) return '#388e3c';
    if (r >= 3.0) return '#ff9800';
    return '#f44336';
  };

  const productId = product._id || product.id;
  const productImage = product.imageUrls || product.imageUrl || product.image || 'https://via.placeholder.com/300x300?text=No+Image';

  return (
    <div className="product-card">
      <Link to={`/product/${productId}`} className="product-card-link">
        <div className="product-image-container">
          <img
            src={productImage}
            alt={product.name}
            className="product-image"
            loading="lazy"
          />
          {discountPct >= 20 && (
            <span className="product-badge">{discountPct}% OFF</span>
          )}
        </div>
      </Link>

      <div className="product-info">
        <Link to={`/product/${productId}`} className="product-name-link">
          <h3 className="product-name" title={product.name}>{product.name}</h3>
        </Link>

        <div className="product-rating">
          <span
            className="rating-badge"
            style={{ backgroundColor: getRatingColor(rating) }}
          >
            {rating} ★
          </span>
          <span className="rating-count">({reviews.toLocaleString()})</span>
        </div>

        <div className="product-price-section">
          <span className="product-price">${numericPrice.toFixed(2)}</span>
          <span className="product-original-price">${Math.round(originalPrice).toFixed(2)}</span>
          <span className="product-discount">{discountPct}% off</span>
        </div>

        {(!product.stock || product.stock <= 0) && (
          <span className="out-of-stock-label">Out of Stock</span>
        )}
      </div>

      {/* Action buttons — outside the Link so they don't navigate */}
      <div className="product-card-actions">
        <button
          className="btn-card-cart"
          onClick={handleAddToCart}
          disabled={!product.stock || product.stock <= 0}
          id={`add-to-cart-${productId}`}
        >
          Add to Cart
        </button>
        <button
          className="btn-card-buy"
          onClick={handleBuyNow}
          disabled={!product.stock || product.stock <= 0}
          id={`buy-now-${productId}`}
        >
          Buy Now
        </button>
      </div>
    </div>
  );
};

export default ProductCard;

