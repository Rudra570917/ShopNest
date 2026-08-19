import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import '../../styles/admin.css';

const AdminLayout = () => {
  const location = useLocation();

  return (
    <div className="admin-container">
      <aside className="admin-sidebar">
        <h2 className="admin-logo">Admin Panel</h2>
        <nav className="admin-nav">
          <Link
            to="/admin/dashboard"
            className={`admin-nav-link ${location.pathname === '/admin/dashboard' ? 'active' : ''}`}
          >
            Dashboard
          </Link>
          <Link
            to="/admin/products"
            className={`admin-nav-link ${location.pathname.includes('/admin/products') ? 'active' : ''}`}
          >
            Products
          </Link>
          <Link
            to="/admin/orders"
            className={`admin-nav-link ${location.pathname.includes('/admin/orders') ? 'active' : ''}`}
          >
            Orders
          </Link>
          <Link
            to="/admin/users"
            className={`admin-nav-link ${location.pathname.includes('/admin/users') ? 'active' : ''}`}
          >
            Users
          </Link>
        </nav>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
