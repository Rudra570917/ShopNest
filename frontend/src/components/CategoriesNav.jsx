import React from 'react';
import { Link } from 'react-router-dom';
import { FiSmartphone, FiMonitor, FiHome, FiBriefcase, FiShoppingBag, FiTruck, FiSmile, FiWatch } from 'react-icons/fi';
import '../styles/categoriesNav.css';

const categories = [
  { name: 'Smartphones', icon: <FiSmartphone size={24} />, search: 'smartphones' },
  { name: 'Fashion', icon: <FiShoppingBag size={24} />, search: 'shirts' },
  { name: 'Laptops', icon: <FiMonitor size={24} />, search: 'laptops' },
  { name: 'Home & Decor', icon: <FiHome size={24} />, search: 'furniture' },
  { name: 'Accessories', icon: <FiBriefcase size={24} />, search: 'accessories' },
  { name: 'Watches', icon: <FiWatch size={24} />, search: 'watches' },
  { name: 'Beauty', icon: <FiSmile size={24} />, search: 'beauty' },
  { name: 'Vehicles', icon: <FiTruck size={24} />, search: 'vehicle' },
];

const CategoriesNav = () => {
  return (
    <div className="categories-nav-wrapper">
      <div className="categories-nav-container">
        {categories.map((cat, index) => (
          <Link 
            key={index} 
            to={`/shop?q=${cat.search}`} 
            className="category-item"
          >
            <div className="category-icon-wrapper">
              <span className="category-icon">{cat.icon}</span>
            </div>
            <span className="category-name">{cat.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoriesNav;
