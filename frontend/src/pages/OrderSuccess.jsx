import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/orderSuccess.css';

const OrderSuccess = () => {
  const location = useLocation();
  const order = location.state?.order;
  const orderId = location.state?.orderId || order?._id;

  return (
    <div className="order-success-page">
      <div className="order-success-card">
        <div className="success-icon-wrapper">
          <div className="success-checkmark">
            <svg viewBox="0 0 52 52" width="60" height="60">
              <circle cx="26" cy="26" r="25" fill="none" className="checkmark-circle" />
              <path fill="none" className="checkmark-check" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
            </svg>
          </div>
        </div>

        <h1 className="success-title">Order Confirmed!</h1>
        <p className="success-subtitle">Thank you for shopping with ShopNest 🛍️</p>

        {orderId && (
          <div className="order-id-box">
            <span className="order-id-label">Order ID</span>
            <span className="order-id-value">#{orderId.toString().slice(-10).toUpperCase()}</span>
          </div>
        )}

        {order && (
          <div className="order-details-table">
            <div className="detail-row">
              <span>Payment Status</span>
              <span className="detail-value success-value">✓ Paid via Razorpay</span>
            </div>
            {order.totalAmount !== undefined && (
              <div className="summary-row total-row">
                <span>Total Amount</span>
                <span>
                  ${order.totalAmount.toFixed(2)}
                </span>
              </div>
            )}
            {order.status && (
              <div className="detail-row">
                <span>Order Status</span>
                <span className={`detail-value status-badge status-${order.status?.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>
            )}
            {order.address && (
              <div className="detail-row">
                <span>Delivery to</span>
                <span className="detail-value">
                  {order.address.city}, {order.address.state}
                </span>
              </div>
            )}
          </div>
        )}

        <p className="email-notice">
          📧 A confirmation email has been sent to your registered email address.
        </p>

        <div className="success-actions">
          <Link to="/profile" className="btn-view-orders" id="view-orders-btn">
            View My Orders
          </Link>
          <Link to="/shop" className="btn-continue-shopping" id="continue-shopping-btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
