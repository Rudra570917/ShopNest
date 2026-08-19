import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset } from '../redux/authSlice';
import { selectTotalCartCount } from '../redux/cartSlice';
import '../styles/navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  const { user } = useSelector((state) => state.auth);
  const totalCartCount = useSelector(selectTotalCartCount);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(reset());
    setShowDropdown(false);
    setMobileOpen(false);
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMobileOpen(false);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close mobile menu on nav
  useEffect(() => {
    setMobileOpen(false);
  }, [navigate]);

  return (
    <nav className="navbar">
      {/* Logo */}
      <div className="navbar-brand">
        <Link to="/" className="navbar-brand-link" onClick={() => setMobileOpen(false)}>
          <img
            src="https://cdn-icons-png.flaticon.com/512/263/263142.png"
            alt="ShopNest"
            className="navbar-logo"
          />
          <span className="navbar-brand-text">ShopNest</span>
        </Link>
      </div>

      {/* Search Bar (desktop) */}
      <form className="navbar-search hide-mobile" onSubmit={handleSearch}>
        <input
          type="text"
          className="navbar-search-input"
          placeholder="Search for products, brands and more"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          id="navbar-search"
          aria-label="Search products"
        />
        <button type="submit" className="navbar-search-btn" aria-label="Search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
        </button>
      </form>

      {/* Desktop Nav Actions */}
      <div className="navbar-actions hide-mobile">
        {/* Cart */}
        <Link to="/cart" className="navbar-icon-btn" id="navbar-cart">
          <span className="nav-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            {totalCartCount > 0 && (
              <span className="cart-badge">{totalCartCount > 99 ? '99+' : totalCartCount}</span>
            )}
          </span>
          <span className="nav-label">Cart</span>
        </Link>

        {/* Profile / Auth */}
        {user ? (
          <div className="navbar-profile" ref={dropdownRef}>
            <button
              className="navbar-icon-btn profile-btn"
              onClick={() => setShowDropdown((v) => !v)}
              id="navbar-profile-btn"
              aria-expanded={showDropdown}
            >
              <span className="nav-icon profile-avatar">
                {(user.name || 'U').charAt(0).toUpperCase()}
              </span>
              <span className="nav-label">{user.name?.split(' ')[0] || 'Account'}</span>
              <svg className={`chevron ${showDropdown ? 'open' : ''}`} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>

            {showDropdown && (
              <div className="profile-dropdown">
                <div className="dropdown-header">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <Link to="/profile" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                  My Orders
                </Link>
                <Link to="/profile" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                  My Profile
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" className="dropdown-item admin-item" onClick={() => setShowDropdown(false)}>
                    Admin Panel
                  </Link>
                )}
                <button className="dropdown-item logout-item" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="navbar-auth-btns">
            <Link to="/login" className="btn-nav-login" id="navbar-login">Login</Link>
            <Link to="/register" className="btn-nav-register" id="navbar-register">Register</Link>
          </div>
        )}
      </div>

      {/* Mobile: Cart + Hamburger */}
      <div className="navbar-mobile-right hide-desktop">
        <Link to="/cart" className="navbar-icon-btn mobile-cart" id="navbar-cart-mobile">
          <span className="nav-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            {totalCartCount > 0 && (
              <span className="cart-badge">{totalCartCount}</span>
            )}
          </span>
        </Link>
        <button
          className="hamburger-btn"
          onClick={() => setMobileOpen((v) => !v)}
          id="navbar-hamburger"
          aria-label="Toggle menu"
        >
          <div className={`hamburger ${mobileOpen ? 'open' : ''}`}>
            <span></span><span></span><span></span>
          </div>
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="mobile-menu hide-desktop">
          <form className="mobile-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="navbar-search-input"
              autoFocus
            />
            <button type="submit" className="navbar-search-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </button>
          </form>
          <nav className="mobile-nav-links">
            <Link to="/" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>Home</Link>
            <Link to="/shop" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>Shop</Link>
            {user ? (
              <>
                <Link to="/profile" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>My Orders</Link>
                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>Admin Panel</Link>
                )}
                <button className="mobile-nav-link logout-mobile" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link to="/register" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>Register</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

