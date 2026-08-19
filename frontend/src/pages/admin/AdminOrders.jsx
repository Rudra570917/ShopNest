import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const STATUS_STYLES = {
  Processing:      { bg: '#fef9c3', color: '#854d0e' },
  Shipped:         { bg: '#dbeafe', color: '#1e40af' },
  Delivered:       { bg: '#dcfce7', color: '#166534' },
  Cancelled:       { bg: '#fee2e2', color: '#991b1b' },
  'Payment Failed':{ bg: '#fee2e2', color: '#991b1b' },
  Pending:         { bg: '#f3f4f6', color: '#374151' },
};

const Badge = ({ text }) => {
  const s = STATUS_STYLES[text] || STATUS_STYLES['Pending'];
  return (
    <span style={{
      padding: '4px 10px',
      borderRadius: '4px',
      background: s.bg,
      color: s.color,
      fontWeight: 600,
      fontSize: '12px',
      whiteSpace: 'nowrap'
    }}>
      {text || 'Processing'}
    </span>
  );
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders');
      setOrders(data);
    } catch (error) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success('Order status updated');
      // Optimistic update — no full refetch needed
      setOrders(prev =>
        prev.map(o => o._id === id ? { ...o, status } : o)
      );
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  // Total revenue of PAID orders (mirrors backend)
  const paidRevenue = orders
    .filter(o => o.paymentStatus === 'Paid' && o.status !== 'Cancelled' && o.status !== 'Payment Failed')
    .reduce((acc, o) => acc + (o.totalAmount || 0), 0);

  const filtered = orders.filter(o => {
    const matchSearch =
      o._id.toString().toLowerCase().includes(search.toLowerCase()) ||
      (o.user?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (o.user?.email || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px', color: '#878787' }}>
      Loading orders...
    </div>
  );

  return (
    <div>
      <div className="admin-header">
        <h1 className="admin-title">Orders Management</h1>
        <div style={{ fontSize: '14px', color: '#878787' }}>
          {orders.length} total · <strong style={{ color: '#388e3c' }}>
            ${paidRevenue.toFixed(2)}
          </strong> revenue
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search by order ID, name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            flex: 1, minWidth: '200px', padding: '10px 14px',
            border: '1px solid #e0e0e0', borderRadius: '6px',
            fontSize: '14px', outline: 'none'
          }}
        />
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          style={{
            padding: '10px 14px', border: '1px solid #e0e0e0',
            borderRadius: '6px', fontSize: '14px',
            background: '#fff', cursor: 'pointer'
          }}
        >
          {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Payment Failed'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Date</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', color: '#878787', padding: '40px' }}>
                  No orders found.
                </td>
              </tr>
            ) : filtered.map(order => (
              <tr key={order._id}>
                <td style={{ fontFamily: 'monospace', fontSize: '12px', whiteSpace: 'nowrap' }}>
                  #{order._id.toString().slice(-8).toUpperCase()}
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>{order.user?.name || 'Unknown'}</div>
                  <div style={{ fontSize: '12px', color: '#878787' }}>{order.user?.email || ''}</div>
                </td>
                <td style={{ fontSize: '13px', color: '#555' }}>
                  {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}
                </td>
                <td style={{ whiteSpace: 'nowrap', fontSize: '13px' }}>
                  {new Date(order.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })}
                </td>
                <td style={{ fontWeight: 600 }}>
                  ${(order.totalAmount || 0).toFixed(2)}
                </td>
                <td>
                  <span style={{
                    padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600,
                    background: order.paymentStatus === 'Paid' ? '#dcfce7' : '#fee2e2',
                    color: order.paymentStatus === 'Paid' ? '#166534' : '#991b1b',
                  }}>
                    {order.paymentStatus || 'Pending'}
                  </span>
                </td>
                <td><Badge text={order.status} /></td>
                <td>
                  <select
                    value={order.status || 'Processing'}
                    onChange={e => updateStatus(order._id, e.target.value)}
                    style={{
                      padding: '6px 10px', borderRadius: '4px',
                      border: '1px solid #e0e0e0', fontSize: '13px',
                      cursor: 'pointer', background: '#fff'
                    }}
                  >
                    {['Processing', 'Shipped', 'Delivered', 'Cancelled'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrders;
