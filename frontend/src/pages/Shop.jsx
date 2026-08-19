import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../redux/productSlice';
import ProductCard from '../components/ProductCard';
import '../styles/shop.css';

const PRICE_RANGES = [
  { label: 'All', min: 0, max: Infinity },
  { label: 'Under $50', min: 0, max: 50 },
  { label: '$50 – $200', min: 50, max: 200 },
  { label: '$200 – $500', min: 200, max: 500 },
  { label: 'Over $500', min: 500, max: Infinity },
];

const SORT_OPTIONS = [
  'Recommended',
  'Price: Low to High',
  'Price: High to Low',
  'Name: A to Z',
  'Name: Z to A',
];

const SkeletonCard = () => (
  <div className="skeleton-card">
    <div className="skeleton skeleton-image"></div>
    <div style={{ padding: '12px' }}>
      <div className="skeleton skeleton-text medium"></div>
      <div className="skeleton skeleton-text short"></div>
      <div className="skeleton skeleton-text price"></div>
    </div>
  </div>
);

const Shop = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, isLoading, isError, message } = useSelector(
    (state) => state.product
  );

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPriceRange, setSelectedPriceRange] = useState('All');
  const [sortOrder, setSortOrder] = useState('Recommended');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    dispatch(getProducts());
  }, [dispatch]);

  // Sync search query from URL
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setSearchQuery(q);
  }, [searchParams]);

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category));
    return ['All', ...Array.from(cats)].filter(Boolean);
  }, [products]);

  // Filter and Sort
  const displayedProducts = useMemo(() => {
    let filtered = [...products];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    const priceRange = PRICE_RANGES.find(r => r.label === selectedPriceRange);
    if (priceRange && selectedPriceRange !== 'All') {
      filtered = filtered.filter(p => p.price >= priceRange.min && p.price <= priceRange.max);
    }

    if (sortOrder === 'Price: Low to High') filtered.sort((a, b) => a.price - b.price);
    else if (sortOrder === 'Price: High to Low') filtered.sort((a, b) => b.price - a.price);
    else if (sortOrder === 'Name: A to Z') filtered.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortOrder === 'Name: Z to A') filtered.sort((a, b) => b.name.localeCompare(a.name));

    return filtered;
  }, [products, selectedCategory, selectedPriceRange, sortOrder, searchQuery]);

  const clearFilters = () => {
    setSelectedCategory('All');
    setSelectedPriceRange('All');
    setSortOrder('Recommended');
    setSearchQuery('');
    setSearchParams({});
  };

  const hasActiveFilters = selectedCategory !== 'All' || selectedPriceRange !== 'All' || searchQuery.trim();

  return (
    <div className="shop-page">
      <div className="shop-container">

        {/* Mobile filter toggle */}
        <div className="mobile-filter-toggle">
          <button
            className="btn-filter-toggle"
            onClick={() => setShowMobileFilters(v => !v)}
          >
            ☰ Filters {hasActiveFilters && <span className="filter-dot"></span>}
          </button>
          <span className="results-count">{displayedProducts.length} results</span>
        </div>

        {/* Sidebar Filters */}
        <aside className={`shop-sidebar ${showMobileFilters ? 'mobile-open' : ''}`}>
          <div className="filter-header">
            <h3 className="filter-main-title">Filters</h3>
            {hasActiveFilters && (
              <button className="btn-clear-filters" onClick={clearFilters}>
                Clear All
              </button>
            )}
          </div>

          {/* Search within filters on mobile */}
          <div className="filter-group hide-desktop">
            <input
              type="text"
              className="shop-search-input"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Categories */}
          <div className="filter-group">
            <h4 className="filter-subtitle">CATEGORIES</h4>
            <div className="filter-pills">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setShowMobileFilters(false);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="filter-group">
            <h4 className="filter-subtitle">PRICE RANGE</h4>
            <div className="filter-list">
              {PRICE_RANGES.map(r => (
                <label key={r.label} className="filter-radio-row">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={selectedPriceRange === r.label}
                    onChange={() => setSelectedPriceRange(r.label)}
                  />
                  <span>{r.label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="shop-main">
          {/* Top bar with sort and count */}
          <div className="shop-topbar">
            <div className="shop-topbar-left">
              <h2 className="shop-title">
                {selectedCategory !== 'All' ? selectedCategory : 'All Products'}
              </h2>
              {!isLoading && (
                <span className="result-count-badge">
                  {displayedProducts.length} item{displayedProducts.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            <div className="sort-section">
              <span className="sort-label">Sort:</span>
              <select
                className="sort-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                id="shop-sort"
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active search indicator */}
          {searchQuery.trim() && (
            <div className="search-indicator">
              Showing results for: <strong>"{searchQuery}"</strong>
              <button className="btn-clear-search" onClick={() => { setSearchQuery(''); setSearchParams({}); }}>
                ✕ Clear
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="products-grid">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : isError ? (
            <div className="shop-error">
              <span className="empty-state-icon">⚠️</span>
              <p>{message || 'Failed to load products. Please try again.'}</p>
              <button className="btn btn-blue" onClick={() => dispatch(getProducts())}>Retry</button>
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">🔍</span>
              <h3>No products found</h3>
              <p>Try adjusting your filters or search query.</p>
              <button className="btn btn-blue" onClick={clearFilters}>Clear Filters</button>
            </div>
          ) : (
            <div className="products-grid">
              {displayedProducts.map((product) => (
                <ProductCard key={product._id || product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
