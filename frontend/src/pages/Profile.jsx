import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { logout } from '../redux/authSlice';
import { toast } from 'react-toastify';
import '../styles/profile.css';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'address' or 'reviews'
  const [addressForm, setAddressForm] = useState({
    mobile: user?.address?.mobile || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || ''
  });

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', addressForm);
      toast.success('Address updated successfully!');
    } catch (error) {
      toast.error('Failed to update address');
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchMyOrders = async () => {
      try {
        const { data } = await api.get('/orders/myorders');
        setOrders(data);
      } catch (error) {
        console.error('Failed to fetch orders', error);
      }
    };

    const fetchMyReviews = async () => {
      try {
        const { data } = await api.get('/products/user/reviews');
        setReviews(data);
      } catch (error) {
        console.error('Failed to fetch reviews', error);
      }
    };

    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchMyOrders(), fetchMyReviews()]);
      setLoading(false);
    };

    loadData();
  }, [user, navigate]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>Your Account</h1>
      </div>

      <div className="profile-layout">
        <div>
          <div className="profile-sidebar-card">
            <div className="profile-user-info">
              <div className="profile-avatar">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <div className="order-label" style={{ marginBottom: 0 }}>Hello,</div>
                <div className="profile-name">{user?.name}</div>
                <div className="profile-email">{user?.email}</div>
              </div>
            </div>
          </div>
          
          <div className="profile-sidebar-card" style={{ padding: 0 }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #f0f0f0', fontWeight: '500', color: '#878787' }}>
              ACCOUNT SETTINGS
            </div>
            <div style={{ padding: '16px', color: '#2874f0', fontWeight: '500', cursor: 'pointer' }}>
              Profile Information
            </div>
            <div onClick={() => setActiveTab('orders')} style={{ padding: '16px', color: activeTab === 'orders' ? '#2874f0' : '#212121', fontWeight: activeTab === 'orders' ? '500' : 'normal', cursor: 'pointer' }}>
              My Orders
            </div>
            <div onClick={() => setActiveTab('address')} style={{ padding: '16px', color: activeTab === 'address' ? '#2874f0' : '#212121', fontWeight: activeTab === 'address' ? '500' : 'normal', cursor: 'pointer' }}>
              Manage Addresses
            </div>
            <div style={{ padding: '16px', borderTop: '1px solid #f0f0f0', borderBottom: '1px solid #f0f0f0', fontWeight: '500', color: '#878787' }}>
              MY STUFF
            </div>
            <div style={{ padding: '16px', color: '#212121', cursor: 'pointer' }}>
              My Rewards
            </div>
            <div onClick={() => setActiveTab('reviews')} style={{ padding: '16px', color: activeTab === 'reviews' ? '#2874f0' : '#212121', fontWeight: activeTab === 'reviews' ? '500' : 'normal', cursor: 'pointer' }}>
              My Reviews & Ratings
            </div>
            <div 
              onClick={handleLogout}
              style={{ padding: '16px', borderTop: '1px solid #f0f0f0', color: '#878787', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              Logout
            </div>
          </div>
        </div>

        <div className="profile-main-card">
          {activeTab === 'orders' ? (
            <>
              <h2 className="profile-section-title">Order History</h2>
              
              {loading ? (
                <p>Loading your orders...</p>
              ) : orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <img src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/batman-returns/images/empty-orders-560d9d.png" alt="No Orders" style={{ maxWidth: '200px', marginBottom: '20px' }} />
                  <h3 style={{ fontSize: '18px', fontWeight: '500' }}>No orders placed yet.</h3>
                  <p style={{ color: '#878787', marginTop: '10px' }}>Start shopping to see your orders here.</p>
                </div>
              ) : (
                <div>
                  {orders.map((order) => (
                    <div key={order._id} className="order-card-container">
                      <div className="order-card-header">
                        <div className="order-info-left">
                          <span className={`order-status-badge status-${(order.status || 'Processing').toLowerCase().replace(' ', '-')}`}>
                            {order.status || 'Processing'}
                          </span>
                          <span className="order-date">Placed on {new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                        <div className="order-info-right">
                          <span className="order-id-text">Order #{order._id.toString().slice(-8).toUpperCase()}</span>
                          <span className="order-total-price">Total: ${(order.totalAmount || 0).toFixed(2)}</span>
                        </div>
                      </div>
                      
                      <div className="order-card-body">
                        {order.items.map((item, index) => {
                          const itemImage = item.image || 'https://via.placeholder.com/80?text=Product';
                          const itemName = item.name || 'Product';
                          const itemPrice = item.price || 0;
                          return (
                            <div key={index} className="order-item-row">
                              <div className="order-item-image-wrapper">
                                <img
                                  src={itemImage}
                                  alt={itemName}
                                  onError={(e) => { e.target.src = 'https://via.placeholder.com/80?text=No+Image'; }}
                                />
                              </div>
                              <div className="order-item-details">
                                <h4 className="order-item-title">{itemName}</h4>
                                <p className="order-item-qty">Qty: {item.quantity}</p>
                              </div>
                              <div className="order-item-price">
                                ${(itemPrice * item.quantity).toFixed(2)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : activeTab === 'reviews' ? (
            <>
              <h2 className="profile-section-title">My Reviews & Ratings</h2>
              {loading ? (
                <p>Loading your reviews...</p>
              ) : reviews.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '500' }}>No reviews yet.</h3>
                  <p style={{ color: '#878787', marginTop: '10px' }}>Rate and review products you have purchased to help others.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {reviews.map((review) => (
                    <div key={review._id} style={{ border: '1px solid #eee', padding: '15px', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                        <img 
                          src={review.productImage} 
                          alt={review.productName} 
                          style={{ width: '50px', height: '50px', objectFit: 'contain' }}
                          onError={(e) => { e.target.src = 'https://via.placeholder.com/50'; }}
                        />
                        <div style={{ flex: 1 }}>
                          <h4 style={{ margin: 0 }}>{review.productName}</h4>
                          <div style={{ color: '#878787', fontSize: '12px' }}>
                            {new Date(review.createdAt || Date.now()).toLocaleDateString()}
                          </div>
                        </div>
                        <div style={{ background: '#388e3c', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                          {review.rating} ★
                        </div>
                      </div>
                      <p style={{ margin: 0, color: '#212121' }}>{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <h2 className="profile-section-title">Manage Addresses</h2>
              <form onSubmit={handleAddressSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
                <input 
                  type="text" 
                  placeholder="Mobile Number" 
                  value={addressForm.mobile}
                  onChange={(e) => setAddressForm({...addressForm, mobile: e.target.value})}
                  style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
                <input 
                  type="text" 
                  placeholder="Street Address" 
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({...addressForm, street: e.target.value})}
                  style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
                <input 
                  type="text" 
                  placeholder="City" 
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({...addressForm, city: e.target.value})}
                  style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
                <input 
                  type="text" 
                  placeholder="State" 
                  value={addressForm.state}
                  onChange={(e) => setAddressForm({...addressForm, state: e.target.value})}
                  style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
                <button type="submit" style={{ padding: '12px', background: '#2874f0', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500' }}>
                  SAVE ADDRESS
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
