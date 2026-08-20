import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { removeFromCart, updateQuantity, selectTotalCartCount } from '../redux/cartSlice';
import { toast } from 'react-toastify';
import '../styles/cart.css';

const Cart = () => {
  const { items } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const totalItems = useSelector(selectTotalCartCount);
  const navigate = useNavigate();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const totalAmount = items.reduce(
    (acc, item) => acc + (item.price || 0) * (item.quantity || 1),
    0
  );
  
  const deliveryFee = totalAmount >= 499 || totalAmount === 0 ? 0 : 5;
  const finalTotal = totalAmount + deliveryFee;

  const handleRemove = (id, name) => {
    dispatch(removeFromCart(id));
    toast.info(`${name} removed from cart`);
  };

  const handleQuantity = (id, qty) => {
    if (qty < 1) return;
    dispatch(updateQuantity({ id, quantity: Number(qty) }));
  };

  const handlePlaceOrder = () => {
    if (!user) {
      toast.warning('Please login to place an order');
      navigate('/login');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div className="cart-container">
      {items.length === 0 ? (
        <div className="empty-cart-card">
          <img src="https://rukminim2.flixcart.com/www/800/800/promos/16/05/2019/d438a32e-765a-4d8b-b4a6-520b560971e8.png?q=90" alt="Empty Cart" />
          <h3>Missing Cart items?</h3>
          <p style={{color: '#878787', fontSize: '14px', marginBottom: '24px'}}>Add some items to your cart to proceed.</p>
          <div style={{ textAlign: 'center', width: '100%' }}>
            <Link to="/" className="btn-place-order" style={{padding: '12px 72px', display: 'inline-block'}}>
              Go to Shop
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Left Column */}
          <div className="cart-left">
            <div className="cart-header-card">
              <h2 className="cart-title">Flipkart (ShopNest) ({totalItems})</h2>
            </div>
            
            {items.map((item) => (
              <div key={item._id || item.id} className="cart-item-card">
                <div className="cart-item-image-col">
                  <Link to={`/product/${item._id || item.id}`}>
                    <img
                      src={item.imageUrls || item.imageUrl || item.image || 'https://via.placeholder.com/150'}
                      alt={item.name}
                      className="cart-item-image"
                    />
                  </Link>
                  
                  <div className="qty-selector">
                    <button 
                      className="qty-btn" 
                      onClick={() => handleQuantity(item._id || item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <input 
                      type="text" 
                      className="qty-input" 
                      value={item.quantity} 
                      readOnly 
                    />
                    <button 
                      className="qty-btn" 
                      onClick={() => handleQuantity(item._id || item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                
                <div className="cart-item-info">
                  <Link to={`/product/${item._id || item.id}`} className="cart-item-name">
                    {item.name}
                  </Link>
                  <p style={{fontSize: '14px', color: '#878787', margin: '4px 0'}}>Seller: RetailNet</p>
                  <p className="cart-item-price">${(item.price || 0).toFixed(2)}</p>
                  
                  <div className="cart-item-actions">
                    <button className="btn-remove">SAVE FOR LATER</button>
                    <button
                      className="btn-remove"
                      onClick={() => handleRemove(item._id || item.id, item.name)}
                    >
                      REMOVE
                    </button>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Proceed to checkout Footer attached to left column */}
            <div className="cart-checkout-footer" style={{ display: 'flex', justifyContent: 'center' }}>
              <button onClick={handlePlaceOrder} className="btn-place-order" style={{ border: 'none', cursor: 'pointer', outline: 'none' }}>
                PLACE ORDER
              </button>
            </div>
          </div>

          {/* Right Column (Sticky) */}
          <div className="cart-right">
            <div className="cart-summary-card">
              <div className="summary-header">
                <h2>PRICE DETAILS</h2>
              </div>
              <div className="summary-body">
                <div className="summary-row">
                  <span>Price ({totalItems} items)</span>
                  <span>${totalAmount.toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Discount</span>
                  <span style={{color: '#388e3c'}}>− $0.00</span>
                </div>
                <div className="summary-row summary-divider">
                  <span>Delivery Charges</span>
                  <span style={{color: '#388e3c'}}>{deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}</span>
                </div>
                <div className="summary-total">
                  <span>Total Amount</span>
                  <span>${finalTotal.toFixed(2)}</span>
                </div>
              </div>
              {deliveryFee === 0 && (
                <div className="summary-savings">
                  You will save $5 on this order
                </div>
              )}
            </div>
            
            <div style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '16px', color: '#878787', fontSize: '13px'}}>
              <img src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/shield_b33c0c.svg" alt="safe" style={{width: '30px'}} />
              <span>Safe and Secure Payments. Easy returns. 100% Authentic products.</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
