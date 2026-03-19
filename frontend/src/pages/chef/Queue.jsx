import React, { useState, useEffect } from 'react';
import api from '../../api/api';

export default function Queue() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchOrders();
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const adminIdentity = user ? (user.adminCategory ? `admin_${user.adminCategory.toLowerCase()}` : user.name) : 'Admin';
    const token = user ? user.token : '';
    const sse = new EventSource(`/api/admin/stream?token=${token}`);
    
    sse.onmessage = (event) => {
      try {
        const newOrder = JSON.parse(event.data);
        setOrders(prev => {
          const exists = prev.find(o => (o._id || o.id) === (newOrder._id || newOrder.id));
          if (exists) return prev;
          return [newOrder, ...prev];
        });
      } catch (err) { }
    };

    return () => {
      sse.close();
    };
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders/active');
      setOrders(response.data.data.orders);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
      setError('Could not connect to live order feed.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const response = await api.patch(`/orders/${id}/status`, { status: newStatus });
      const updatedOrder = response.data.data.order;

      setOrders(prevOrders => {
        if (newStatus === 'COLLECTED' || newStatus === 'CANCELLED') {
          return prevOrders.filter(o => (o._id || o.id) !== id);
        }
        return prevOrders.map(o => (o._id || o.id) === id ? {
          ...o,
          status: updatedOrder.status,
          updatedAt: updatedOrder.updatedAt
        } : o);
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    }
  };

  if (loading && orders.length === 0) return <div style={{ color: 'var(--text-secondary)', padding: '40px' }}>Connecting to kitchen...</div>;

  return (
    <div>
      <div style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
          <h1 className="display-font" style={{ fontSize: '2.5rem' }}>
            Live <span style={{ color: 'var(--accent-secondary)' }}>{typeof adminIdentity !== 'undefined' ? adminIdentity : 'Order'} Queue</span>
          </h1>
          <button onClick={fetchOrders} className="glass" style={{ padding: '8px 16px', borderRadius: '10px', fontSize: '0.8rem', cursor: 'pointer' }}>
            🔄 Refresh
          </button>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
          Manage and track incoming orders in real-time. Keep the kitchen moving!
        </p>
      </div>

      {error && <div style={{ color: '#ef4444', marginBottom: '20px' }}>{error}</div>}

      <div style={{ marginBottom: '32px' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
          <input
            type="text"
            placeholder="Search Token or Student..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass"
            style={{
              width: '100%',
              padding: '14px 14px 14px 44px',
              borderRadius: '16px',
              color: 'white',
              border: '1px solid var(--glass-border)',
              fontSize: '1rem'
            }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
        {orders
          .filter(order => {
            const query = searchQuery.toLowerCase();
            const token = String(order.tokenNumber);
            const name = (order.student?.name || '').toLowerCase();
            return token.includes(query) || name.includes(query);
          })
          .map(order => (
            <div key={order._id || order.id} className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>#{order.tokenNumber || (order._id || order.id).slice(-4).toUpperCase()}</span>
                  <h3 style={{ fontSize: '1.2rem', marginTop: '4px' }}>{order.student?.name || 'Customer'}</h3>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{ color: 'var(--accent-primary)', fontSize: '0.85rem', fontWeight: 600 }}>{order.student?.rollNo || 'N/A'}</span>
                    {order.scheduledAt && (
                      <span style={{ fontSize: '0.75rem', color: '#8b5cf6', background: 'rgba(139, 92, 246, 0.15)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                        🕒 Scheduled: {new Date(order.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                </div>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  background: order.status === 'preparing' ? 'rgba(212, 175, 55, 0.1)' : (order.status === 'ready' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.05)'),
                  color: order.status === 'preparing' ? 'var(--accent-primary)' : (order.status === 'ready' ? '#10b981' : 'var(--text-secondary)'),
                  border: order.status === 'preparing' ? '1px solid var(--accent-primary)' : (order.status === 'ready' ? '1px solid #10b981' : '1px solid var(--glass-border)')
                }}>
                  {order.status.toUpperCase()}
                </span>
              </div>

              <div style={{ marginBottom: '24px' }}>
                {order.items.map((item, i) => (
                  <div key={i} style={{ color: 'var(--text-secondary)', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-primary)' }}></div>
                      <span style={{ fontWeight: 600, color: 'white' }}>{item.quantity}x</span> {item.name}
                    </div>
                    <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>₹{item.price} ea.</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                {order.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '12px', flex: 1 }}>
                    <button
                      className="btn-primary"
                      style={{ flex: 1 }}
                      onClick={() => updateStatus(order._id || order.id, 'PREPARING')}
                    >
                      Accept
                    </button>
                    <button
                      className="glass"
                      style={{ flex: 1, color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)' }}
                      onClick={() => updateStatus(order._id || order.id, 'CANCELLED')}
                    >
                      Reject
                    </button>
                  </div>
                )}
                {order.status === 'preparing' && (
                  <button
                    className="btn-primary"
                    style={{ flex: 1, background: 'var(--accent-secondary)' }}
                    onClick={() => updateStatus(order._id || order.id, 'READY')}
                  >
                    Mark Ready
                  </button>
                )}
                {order.status === 'ready' && (
                  <button
                    className="btn-primary"
                    style={{ flex: 1, background: '#10b981' }}
                    onClick={() => updateStatus(order._id || order.id, 'COLLECTED')}
                  >
                    Mark Collected
                  </button>
                )}
                <button className="glass" style={{ flex: 1, padding: '10px', borderRadius: '12px', color: 'white', cursor: 'pointer' }}>
                  Details
                </button>
              </div>

              <div style={{ marginTop: '20px', textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Placed at {new Date(order.createdAt).toLocaleTimeString()}
              </div>
            </div>
          ))}
        {orders.length > 0 && orders.filter(order => {
          const query = searchQuery.toLowerCase();
          const token = String(order.tokenNumber);
          const name = (order.student?.name || '').toLowerCase();
          return token.includes(query) || name.includes(query);
        }).length === 0 && (
            <div style={{ color: 'var(--text-muted)', padding: '40px', textAlign: 'center', gridColumn: '1 / -1' }}>
              No orders match your search.
            </div>
          )}
        {orders.length === 0 && (
          <div style={{ color: 'var(--text-muted)', padding: '40px', textAlign: 'center', gridColumn: '1 / -1' }}>
            No active orders. Perfect time for a coffee! ☕
          </div>
        )}
      </div>
    </div>
  );
}
