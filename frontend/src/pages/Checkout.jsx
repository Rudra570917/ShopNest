import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { clearCart } from '../redux/cartSlice';
import api from '../utils/api';
import { toast } from 'react-toastify';
import '../styles/checkout.css';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const Checkout = () => {
  const { items } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState(
    new URLSearchParams(location.search).get('failed') === 'true'
  );

  useEffect(() => {
    if (items.length === 0) navigate('/cart');
  }, [items, navigate]);

  const subtotal = items.reduce(
    (acc, item) => acc + (item.price || 0) * (item.quantity || 1),
    0
  );
  const deliveryFee = subtotal >= 499 ? 0 : 40;
  const totalAmount = subtotal + deliveryFee;

  const onChange = (e) => {
    let { name, value } = e.target;
    
    // Prevent numbers/special characters in fullName and city
    if (name === 'fullName' || name === 'city') {
      value = value.replace(/[^a-zA-Z\s]/g, '');
    }
    // Prevent alphabets/special chars in phone and postalCode
    if (name === 'phone' || name === 'postalCode') {
      value = value.replace(/\D/g, '');
    }

    setShippingAddress({ ...shippingAddress, [name]: value });
  };

  const validateAddress = () => {
    const { fullName, phone, street, city, state, postalCode } = shippingAddress;
    if (!fullName.trim()) { toast.error('Full name is required'); return false; }
    if (!phone.trim() || !/^[6-9]\d{9}$/.test(phone.replace(/\s/g,''))) {
      toast.error('Enter a valid 10-digit Indian phone number'); return false;
    }
    if (!street.trim()) { toast.error('Street address is required'); return false; }
    if (!city.trim()) { toast.error('City is required'); return false; }
    if (!state.trim()) { toast.error('State is required'); return false; }
    if (!postalCode.trim() || !/^\d{6}$/.test(postalCode)) {
      toast.error('Enter a valid 6-digit PIN code'); return false;
    }
    return true;
  };

  const handlePayWithRazorpay = async (e) => {
    e.preventDefault();
    if (!validateAddress()) return;
    if (items.length === 0) { toast.error('Your cart is empty'); return; }

    setIsProcessing(true);
    setPaymentFailed(false);

    try {
      // Load Razorpay checkout SDK
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error('Razorpay checkout failed to load. Check your internet connection.');
        setIsProcessing(false);
        return;
      }

      // STEP 1: Create Razorpay order on our backend (server-side price calculation)
      const orderItems = items.map((item) => ({
        productId: item._id || item.id,
        quantity: item.quantity || 1,
      }));

      const { data: orderData } = await api.post('/payment/order', { items: orderItems });

      if (!orderData.razorpayOrderId) {
        toast.error('Failed to initiate payment. Please try again.');
        setIsProcessing(false);
        return;
      }

      // STEP 2: Open Razorpay checkout
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'ShopNest',
        description: `Payment for ${items.length} item(s)`,
        image: 'https://cdn-icons-png.flaticon.com/512/263/263142.png',
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: user?.name || shippingAddress.fullName,
          email: user?.email || '',
          contact: shippingAddress.phone,
        },
        notes: {
          orderId: orderData.razorpayOrderId,
        },
        theme: { color: '#2874f0' },
        handler: async (response) => {
          // STEP 3: Verify payment on backend, then create order
          try {
            const { data: verifyData } = await api.post('/payment/verify', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              address: shippingAddress,
              items: orderData.validatedItems,
            });

            dispatch(clearCart());
            toast.success('Order placed successfully!');
            navigate('/order-success', {
              state: { order: verifyData.order, orderId: verifyData.orderId },
            });
          } catch (verifyError) {
            const msg = verifyError.response?.data?.message || 'Payment verification failed';
            toast.error(msg + ' Please contact support with Payment ID: ' + response.razorpay_payment_id);
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            toast.info('Payment cancelled. Your cart is saved.');
            setIsProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        toast.error(`Payment failed: ${response.error.description}`);
        setPaymentFailed(true);
        setIsProcessing(false);
      });
      rzp.open();

    } catch (error) {
      const msg = error.response?.data?.message || error.message || 'Something went wrong';
      if (error.response?.data?.code === 'PAYMENT_NOT_CONFIGURED') {
        toast.error('Payment gateway not configured. Please add Razorpay credentials to backend/.env');
      } else {
        toast.error(msg);
      }
      setIsProcessing(false);
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <h1 className="checkout-heading">Secure Checkout</h1>

        {paymentFailed && (
          <div className="payment-failed-banner">
            ⚠️ Your previous payment failed. Your cart is preserved — please try again.
          </div>
        )}

        <div className="checkout-grid">
          {/* Address Form */}
          <div className="checkout-form-section">
            <div className="checkout-section-card">
              <h2 className="checkout-section-title">
                <span className="step-badge">1</span>
                Delivery Address
              </h2>

              <form id="checkout-form" onSubmit={handlePayWithRazorpay}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      className="form-control"
                      value={shippingAddress.fullName}
                      onChange={onChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mobile Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control"
                      value={shippingAddress.phone}
                      onChange={onChange}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Address (House No., Street, Area) *</label>
                  <input
                    type="text"
                    name="street"
                    className="form-control"
                    value={shippingAddress.street}
                    onChange={onChange}
                    placeholder="House No., Building, Street, Area"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input
                      type="text"
                      name="city"
                      className="form-control"
                      value={shippingAddress.city}
                      onChange={onChange}
                      placeholder="City"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State *</label>
                    <select
                      name="state"
                      className="form-control"
                      value={shippingAddress.state}
                      onChange={onChange}
                      required
                    >
                      <option value="">Select State</option>
                      {['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">PIN Code *</label>
                    <input
                      type="text"
                      name="postalCode"
                      className="form-control"
                      value={shippingAddress.postalCode}
                      onChange={onChange}
                      placeholder="6-digit PIN"
                      maxLength={6}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input
                      type="text"
                      name="country"
                      className="form-control"
                      value="India"
                      readOnly
                      style={{ backgroundColor: '#f5f5f5', color: '#888', cursor: 'not-allowed' }}
                    />
                  </div>
                </div>
              </form>
            </div>

            {/* Payment Section */}
            <div className="checkout-section-card">
              <h2 className="checkout-section-title">
                <span className="step-badge">2</span>
                Payment
              </h2>
              <div className="payment-info">
                <div className="payment-method-badge">
                  <img
                    src="https://razorpay.com/assets/razorpay-logo.svg"
                    alt="Razorpay"
                    style={{height: '20px'}}
                    onError={(e) => { e.target.style.display='none'; }}
                  />
                  <span>Secure payment via Razorpay</span>
                </div>
                <p className="payment-note">
                  💳 Supports UPI, Net Banking, Cards, Wallets &amp; more.
                </p>
                <div className="test-mode-notice">
                  🧪 <strong>TEST MODE</strong> — Use test card: <code>4111 1111 1111 1111</code> | Expiry: any future date | CVV: any 3 digits
                </div>
              </div>

              <button
                type="submit"
                form="checkout-form"
                className="btn-pay-now"
                disabled={isProcessing}
                id="pay-now-btn"
              >
                {isProcessing ? (
                  <span className="pay-loading">
                    <span className="pay-spinner"></span>
                    Processing...
                  </span>
                ) : (
                  <>Pay ${totalAmount.toFixed(2)} Securely</>
                )}
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="checkout-summary-section">
            <div className="checkout-section-card summary-card">
              <h2 className="checkout-section-title">Order Summary</h2>

              <div className="summary-items">
                {items.map((item) => {
                  const id = item._id || item.id;
                  const img = item.imageUrls || item.imageUrl || item.image;
                  return (
                    <div key={id} className="summary-item">
                      {img && (
                        <img src={img} alt={item.name} className="summary-item-img" />
                      )}
                      <div className="summary-item-details">
                        <p className="summary-item-name">{item.name}</p>
                        <p className="summary-item-qty">Qty: {item.quantity || 1}</p>
                      </div>
                      <span className="summary-item-price">
                        ${((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="summary-divider"></div>

              <div className="price-breakdown">
                <div className="price-row">
                  <span>Price ({items.length} item{items.length > 1 ? 's' : ''})</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="price-row">
                  <span>Delivery</span>
                  <span className={deliveryFee === 0 ? 'free-delivery' : ''}>
                    {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
                  </span>
                </div>
              </div>

              <div className="summary-divider"></div>

              <div className="price-row total-row">
                <strong>Total Amount</strong>
                <strong>${totalAmount.toFixed(2)}</strong>
              </div>

              {deliveryFee === 0 && (
                <p className="savings-note">🎉 You save $40.00 on delivery!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
