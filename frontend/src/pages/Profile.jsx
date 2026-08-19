import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { logout } from '../redux/authSlice';
import '../styles/profile.css';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchMyOrders = async () => {
      try {
        const { data } = await api.get('/orders/myorders');
        setOrders(data);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch orders', error);
        setLoading(false);
      }
    };

    fetchMyOrders();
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
            <div style={{ padding: '16px', color: '#212121', cursor: 'pointer' }}>
              Manage Addresses
            </div>
            <div style={{ padding: '16px', borderTop: '1px solid #f0f0f0', borderBottom: '1px solid #f0f0f0', fontWeight: '500', color: '#878787' }}>
              MY STUFF
            </div>
            <div style={{ padding: '16px', color: '#212121', cursor: 'pointer' }}>
              My Rewards
            </div>
            <div style={{ padding: '16px', color: '#212121', cursor: 'pointer' }}>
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
                      // item.image, item.name, item.price are stored flat in the Order document
                      // item.productId is just an ObjectId (not populated), do NOT rely on it for display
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
        </div>
      </div>
    </div>
  );
};

export default Profile;
