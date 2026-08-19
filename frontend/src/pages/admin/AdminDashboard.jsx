import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import '../../styles/adminDashboard.css';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics')
      .then(({ data }) => setStats(data))
      .catch(() => toast.error('Failed to fetch analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="dash-loading">Loading dashboard...</div>;
  if (!stats) return null;

  const statusMap = {};
  (stats.ordersByStatus || []).forEach(s => { statusMap[s._id] = s.count; });

  const chartData = stats.revenueByMonth || [];
  const maxRevenue = Math.max(...chartData.map(d => d.revenue), 1);

  return (
    <div className="dash-root">
      <h1 className="dash-page-title">Dashboard</h1>

      {/* Stat Cards */}
      <div className="dash-stats-grid">
        <div className="dash-stat-card">
          <p className="dash-stat-label">Total Revenue</p>
          <p className="dash-stat-value">${(stats.totalRevenue || 0).toFixed(2)}</p>
          <p className="dash-stat-note">{stats.paidOrdersCount || 0} paid orders</p>
        </div>
        <div className="dash-stat-card">
          <p className="dash-stat-label">Total Orders</p>
          <p className="dash-stat-value">{stats.totalOrders || 0}</p>
          <p className="dash-stat-note">{statusMap['Processing'] || 0} processing</p>
        </div>
        <div className="dash-stat-card">
          <p className="dash-stat-label">Total Users</p>
          <p className="dash-stat-value">{stats.totalUsers || 0}</p>
          <p className="dash-stat-note">registered accounts</p>
        </div>
        <div className="dash-stat-card">
          <p className="dash-stat-label">Total Products</p>
          <p className="dash-stat-value">{stats.totalProducts || 0}</p>
          <p className="dash-stat-note">in catalogue</p>
        </div>
      </div>

      <div className="dash-two-col">
        {/* Order Status */}
        <div className="dash-card">
          <h2 className="dash-card-title">Orders by Status</h2>
          <table className="dash-simple-table">
            <tbody>
              {['Processing','Shipped','Delivered','Cancelled','Pending'].map(key => (
                <tr key={key}>
                  <td>{key}</td>
                  <td className="dash-status-count">{statusMap[key] || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Revenue Bar Chart */}
        <div className="dash-card">
          <h2 className="dash-card-title">Monthly Revenue (last 6 months)</h2>
          {chartData.length === 0 ? (
            <p className="dash-empty">No revenue data yet.</p>
          ) : (
            <div className="dash-bar-chart">
              {chartData.map((d, i) => (
                <div key={i} className="dash-bar-col">
                  <p className="dash-bar-val">${Math.round(d.revenue)}</p>
                  <div className="dash-bar-wrap">
                    <div
                      className="dash-bar"
                      style={{ height: `${Math.max((d.revenue / maxRevenue) * 100, 4)}%` }}
                    />
                  </div>
                  <p className="dash-bar-label">{MONTH_NAMES[(d._id.month || 1) - 1]}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="dash-card" style={{ marginTop: '20px' }}>
        <h2 className="dash-card-title">Recent Orders</h2>
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(stats.recentOrders || []).map(order => (
                <tr key={order._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>
                    #{order._id.toString().slice(-8).toUpperCase()}
                  </td>
                  <td>
                    <div>{order.user?.name || 'Unknown'}</div>
                    <div style={{ fontSize: '12px', color: '#878787' }}>{order.user?.email}</div>
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td><strong>${(order.totalAmount || 0).toFixed(2)}</strong></td>
                  <td>
                    <span className={`dash-badge ${order.paymentStatus === 'Paid' ? 'badge-green' : 'badge-red'}`}>
                      {order.paymentStatus || 'Pending'}
                    </span>
                  </td>
                  <td>
                    <span className={`dash-badge badge-${
                      order.status === 'Delivered' ? 'green' :
                      order.status === 'Cancelled' ? 'red' :
                      order.status === 'Shipped'   ? 'blue' : 'yellow'
                    }`}>
                      {order.status || 'Processing'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
