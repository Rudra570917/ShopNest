import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getProductDetails } from '../redux/productSlice';
import { addToCart } from '../redux/cartSlice';
import { toast } from 'react-toastify';
import api from '../utils/api';
import '../styles/productDetails.css';

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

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

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!rating || !comment) {
      toast.error('Please provide a rating and comment');
      return;
    }
    try {
      setSubmittingReview(true);
      await api.post(`/products/${id}/reviews`, { rating, comment });
      toast.success('Review submitted successfully');
      setRating(0);
      setComment('');
      dispatch(getProductDetails(id)); // refresh product details
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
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
          <h1 className="product-details-title">{product.name}</h1>
          <div className="product-meta">
            <span className="product-category">{product.category}</span>
          </div>
          <p className="product-desc">{product.description}</p>
          
          <div className="product-price-box">
            <span className="price-label">Price:</span>
            <span className="product-details-price">${product.price?.toFixed(2)}</span>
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
        {user ? (
          <div style={{ marginTop: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
            <h3>Write a Customer Review</h3>
            <form onSubmit={submitHandler} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px' }}>Rating</label>
                <select 
                  value={rating} 
                  onChange={(e) => setRating(Number(e.target.value))}
                  style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd', width: '100%', maxWidth: '200px' }}
                >
                  <option value="">Select...</option>
                  <option value="1">1 - Poor</option>
                  <option value="2">2 - Fair</option>
                  <option value="3">3 - Good</option>
                  <option value="4">4 - Very Good</option>
                  <option value="5">5 - Excellent</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px' }}>Comment</label>
                <textarea
                  row="3"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd', width: '100%' }}
                ></textarea>
              </div>
              <button 
                disabled={submittingReview} 
                type="submit" 
                style={{ padding: '10px 20px', background: '#2874f0', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', alignSelf: 'flex-start' }}
              >
                Submit Review
              </button>
            </form>
          </div>
        ) : (
          <div style={{ marginTop: '20px' }}>
            Please <Link to="/login" style={{ color: '#2874f0' }}>log in</Link> to write a review.
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
