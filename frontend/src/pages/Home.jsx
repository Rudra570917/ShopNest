import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getProducts } from '../redux/productSlice';
import ProductCard from '../components/ProductCard';
import CategoriesNav from '../components/CategoriesNav';
import { Link } from 'react-router-dom';
import '../styles/productCard.css';

const Home = () => {
  const dispatch = useDispatch();
  const { products, isLoading, isError, message } = useSelector(
    (state) => state.product
  );

  useEffect(() => {
    dispatch(getProducts());
  }, [dispatch]);

  const latestProducts = products ? products.slice(0, 12) : [];

  return (
    <>
      <CategoriesNav />
      <div className="home-banner-static">
        <div className="banner-content">
          <h1>Welcome to <span>ShopNest</span></h1>
          <p>Discover top-rated electronics, fashion, and lifestyle products with a seamless shopping experience.</p>
          <Link to="/shop" className="btn banner-btn-primary">
            Explore All Products
          </Link>
        </div>
        <div className="banner-decoration"></div>
      </div>

      <div className="container" id="products">
        <h2 style={{ marginTop: '40px', marginBottom: '20px', textAlign: 'center' }}>
          Latest Products
        </h2>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
        ) : isError ? (
          <div style={{ color: 'red', padding: '20px' }}>{message}</div>
        ) : (
          <>
            <div className="products-horizontal-slider">
              {latestProducts.map((product) => (
                <div key={product._id || product.id} className="slider-item">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px', marginBottom: '40px' }}>
              <Link to="/shop" className="btn btn-primary" style={{ padding: '10px 30px', fontSize: '16px' }}>
                View All Products
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Home;
    