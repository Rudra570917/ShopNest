import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getProductDetails } from '../redux/productSlice';
import { addToCart } from '../redux/cartSlice';
import { toast } from 'react-toastify';
import '../styles/productDetails.css';

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [qty, setQty] = useState(1);

  const { product, isLoading, isError, message } = useSelector(
    (state) => state.product
  );
  
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate(); // Remember to import useNavigate

  useEffect(() => {
    dispatch(getProductDetails(id));
  }, [dispatch, id]);

  const handleAddToCart = () => {
    if (!user) {
      toast.error('You must be logged in to add items to your cart.');
      navigate('/login');
      return;
    }
    dispatch(addToCart({ ...product, quantity: qty }));
    toast.success(`${product.name} added to cart!`);
  };

  if (isLoading) return <div className="container" style={{ padding: '40px' }}>Loading...</div>;
  if (isError) return <div className="container" style={{ padding: '40px', color: 'red' }}>{message}</div>;
  if (!product) return null;

  return (
    <div className="container product-details-container">
      <Link to="/" className="btn btn-outline" style={{ marginBottom: '20px' }}>
        &larr; Back to Products
      </Link>
      <div className="product-details-grid">
        <div className="product-image-col">
          <img
            src={product.imageUrls || product.imageUrl || product.image || 'https://via.placeholder.com/600'}
            alt={product.name}
            className="product-main-image"
          />
        </div>
        
        <div className="product-info-col">
          <h1 className="product-title">{product.name}</h1>
          <div className="product-meta">
            <span className="product-category">{product.category}</span>
          </div>
          <p className="product-desc">{product.description}</p>
          
          <div className="product-price-box">
            <span className="price-label">Price:</span>
            <span className="price-value">${product.price?.toFixed(2)}</span>
          </div>

          <div className="product-status">
            Status: {product.stock > 0 ? (
              <span style={{ color: 'green', fontWeight: 'bold' }}>In Stock ({product.stock})</span>
            ) : (
              <span style={{ color: 'red', fontWeight: 'bold' }}>Out of Stock</span>
            )}
          </div>

          {product.stock > 0 && (
            <div className="product-actions">
              <div className="qty-selector">
                <label>Qty:</label>
                <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className="form-control" style={{ width: '80px', display: 'inline-block', marginLeft: '10px' }}>
                  {[...Array(product.stock).keys()].map((x) => (
                    <option key={x + 1} value={x + 1}>
                      {x + 1}
                    </option>
                  ))}
                </select>
              </div>
              <button onClick={handleAddToCart} className="btn btn-primary btn-add-cart">
                Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="reviews-section">
        <h2 className="reviews-title">Ratings & Reviews ({product.numReviews || 0})</h2>
        {(!product.reviews || product.reviews.length === 0) ? (
          <p>No reviews yet.</p>
        ) : (
          <div>
            {product.reviews.map((review, idx) => (
              <div key={idx} className="review-card">
                <div className="review-header">
                  <span className="review-name">{review.name}</span>
                  <span className="review-date">{new Date(review.createdAt || Date.now()).toLocaleDateString()}</span>
                </div>
                <div className="review-rating">{review.rating} ★</div>
                <div className="review-comment">{review.comment}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
