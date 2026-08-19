import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { register, verifyOtp, reset } from '../redux/authSlice';
import { toast } from 'react-toastify';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import '../styles/auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  const [otpValue, setOtpValue] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { name, email, password, confirmPassword } = formData;

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isOtpSent, registrationEmail, isLoading, isError } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isError) {
      dispatch(reset());
    }

    // Only redirect to home if we are successfully verified/logged in
    if (user) {
      navigate('/');
    }

    dispatch(reset());
  }, [user, isError, navigate, dispatch]);

  const onChange = (e) => {
    let { name, value } = e.target;
    if (name === 'name') {
      value = value.replace(/[^a-zA-Z\s]/g, '');
    }
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const validatePassword = (pass) => {
    const minLength = /.{8,}/;
    const uppercase = /[A-Z]/;
    const number = /[0-9]/;
    const specialChar = /[!@#$%^&*(),.?":{}|<>]/;

    if (!minLength.test(pass)) return "Password must be at least 8 characters long";
    if (!uppercase.test(pass)) return "Password must contain at least one uppercase letter";
    if (!number.test(pass)) return "Password must contain at least one number";
    if (!specialChar.test(pass)) return "Password must contain at least one special character";
    return null;
  };

  const onSubmit = (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (!name || !email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      toast.error(passwordError);
      return;
    }

    const userData = {
      name,
      email,
      password,
    };

    dispatch(register(userData));
  };

  const onOtpSubmit = (e) => {
    e.preventDefault();
    if (!otpValue || otpValue.length !== 6 || !/^\d+$/.test(otpValue)) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    dispatch(verifyOtp({ email: registrationEmail || email, otp: otpValue }));
  };

  if (isOtpSent) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>Verify Email</h2>
          <p style={{ marginBottom: '20px', color: 'var(--text-light)' }}>
            We've sent an OTP to <strong>{registrationEmail || email}</strong>. Please enter it below.
          </p>
          <form onSubmit={onOtpSubmit}>
            <div className="form-group">
              <label className="form-label">OTP</label>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <input
                  type="text"
                  className="form-control"
                  style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px', fontWeight: 'bold' }}
                  value={otpValue}
                  onChange={(e) => {
                    // Only allow numbers
                    const val = e.target.value.replace(/\D/g, '');
                    setOtpValue(val);
                  }}
                  placeholder="------"
                  maxLength="6"
                  pattern="\d*"
                  inputMode="numeric"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={isLoading || otpValue.length !== 6}>
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Create account</h2>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">Your name</label>
            <input
              type="text"
              className="form-control"
              name="name"
              value={name}
              onChange={onChange}
              placeholder="First and last name"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              name="email"
              value={email}
              onChange={onChange}
              placeholder="Email address"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                name="password"
                value={password}
                onChange={onChange}
                placeholder="Min 8 chars, 1 uppercase, 1 number, 1 special char"
              />
              <span 
                className="password-toggle-icon" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Re-enter password</label>
            <div className="password-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                className="form-control"
                name="confirmPassword"
                value={confirmPassword}
                onChange={onChange}
                placeholder="Re-enter password"
              />
              <span 
                className="password-toggle-icon" 
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={isLoading}>
            {isLoading ? 'Registering...' : 'Continue'}
          </button>
        </form>
        <p className="auth-redirect">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
