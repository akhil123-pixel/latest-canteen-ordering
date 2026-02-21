import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const { addToCart, clearCart } = useCart();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reviewingItem, setReviewingItem] = useState(null); // { menuItemId, orderId, name }
    const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
    const [submitting, setSubmitting] = useState(false);

    const handleOrderAgain = (order) => {
        clearCart();
        order.items.forEach(item => {
            const product = {
                _id: item.itemId,
                name: item.name,
                price: item.price,
                imageUrl: item.imageUrl
            };
            for (let i = 0; i < item.quantity; i++) {
                addToCart(product);
            }
        });
        navigate('/cart');
    };

    const [prevReadyOrders, setPrevReadyOrders] = useState(new Set());

    useEffect(() => {
        // Request notification permission on mount
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }

        fetchOrders();
        const interval = setInterval(fetchOrders, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/orders/my');
            const newOrders = response.data.data.orders;
            setOrders(newOrders);

            // Check for newly 'ready' orders to notify
            const currentReadyIds = new Set(
                newOrders
                    .filter(o => o.status === 'ready')
                    .map(o => o._id || o.id)
            );

            // Detect transition to 'ready'
            if ('Notification' in window && Notification.permission === 'granted') {
                newOrders.forEach(order => {
                    const orderId = order._id || order.id;
                    if (order.status === 'ready' && !prevReadyOrders.has(orderId)) {
                        new Notification('🍽️ Order Ready!', {
                            body: `Your order #${order.tokenNumber} is prepared and ready for collection.`,
                            icon: '/logo192.png' // or any available app icon
                        });
                    }
                });
            }

            setPrevReadyOrders(currentReadyIds);
        } catch (err) {
            setError('Failed to load your orders.');
        } finally {
            setLoading(false);
        }
    };

    const handleCollect = async (id) => {
        try {
            await api.patch(`/orders/${id}/status`, { status: 'COLLECTED' });
            setOrders(orders.map(o => (o._id || o.id) === id ? { ...o, status: 'completed' } : o));
            alert('Order marked as collected!');
        } catch (err) {
            alert('Failed to update status.');
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/reviews', {
                menuItemId: reviewingItem.menuItemId,
                orderId: reviewingItem.orderId,
                rating: reviewData.rating,
                comment: reviewData.comment
            });
            setReviewingItem(null);
            setReviewData({ rating: 5, comment: '' });
            alert('Review submitted! Thank you.');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to submit review.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Loading your orders...</div>;

    return (
        <div>
            <div style={{ marginBottom: '40px' }}>
                <h1 className="display-font" style={{ fontSize: '2.5rem', marginBottom: '16px' }}>
                    Your <span style={{ color: 'var(--accent-secondary)' }}>Orders</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px' }}>
                    Track your live orders and review completed meals.
                </p>
            </div>

            <div style={{ display: 'grid', gap: '24px' }}>
                {orders.filter(o => o.status !== 'completed').length === 0 ? (
                    <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
                        <p style={{ color: 'var(--text-secondary)' }}>You haven't placed any orders yet.</p>
                    </div>
                ) : (
                    orders.filter(o => o.status !== 'completed').map(order => (
                        <div key={order._id || order.id} className="glass-card" style={{ padding: '30px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'flex-start' }}>
                                <div>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>TOKEN #{order.tokenNumber}</span>
                                    <div style={{ marginTop: '4px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleString()}</div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <div style={{
                                            padding: '6px 14px',
                                            borderRadius: '30px',
                                            fontSize: '0.8rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            background: order.status === 'completed' ? 'rgba(16, 185, 129, 0.1)' : (order.status === 'ready' ? 'rgba(212, 175, 55, 0.1)' : 'rgba(255, 255, 255, 0.05)'),
                                            color: order.status === 'completed' ? '#10b981' : (order.status === 'ready' ? 'var(--accent-primary)' : 'var(--text-secondary)'),
                                            border: `1px solid ${order.status === 'completed' ? '#10b981' : (order.status === 'ready' ? 'var(--accent-primary)' : 'var(--glass-border)')}`
                                        }}>
                                            {order.status}
                                        </div>
                                        <button
                                            onClick={() => handleOrderAgain(order)}
                                            className="btn-secondary"
                                            style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                                        >
                                            Order Again
                                        </button>
                                    </div>
                                    {order.status === 'ready' && (
                                        <button
                                            onClick={() => handleCollect(order._id || order.id)}
                                            className="btn-primary"
                                            style={{ padding: '4px 12px', fontSize: '0.8rem', width: 'auto' }}
                                        >
                                            Mark Collected
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div style={{ marginBottom: '24px' }}>
                                {order.items.map((item, i) => (
                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', alignItems: 'center' }}>
                                        <span style={{ color: 'var(--text-primary)' }}>{item.quantity}x {item.name}</span>
                                        {order.status === 'completed' && (
                                            <button
                                                className="glass"
                                                onClick={() => setReviewingItem({ menuItemId: item.itemId, orderId: order._id || order.id, name: item.name })}
                                                style={{ fontSize: '0.8rem', padding: '6px 12px', borderRadius: '8px', color: 'var(--accent-primary)', cursor: 'pointer' }}
                                            >
                                                Write Review
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '20px', borderTop: '1px solid var(--glass-border)' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Total Amount</span>
                                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>₹{order.total}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Review Modal */}
            {
                reviewingItem && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 3000,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
                    }} onClick={() => setReviewingItem(null)}>
                        <div className="glass-card" style={{ maxWidth: '450px', width: '100%', padding: '40px' }} onClick={e => e.stopPropagation()}>
                            <h3 className="display-font" style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Review Dish</h3>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>How was the <strong>{reviewingItem.name}</strong>?</p>

                            <form onSubmit={handleReviewSubmit}>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '12px', fontSize: '0.9rem' }}>Rating</label>
                                    <div style={{ display: 'flex', gap: '12px', fontSize: '1.5rem', cursor: 'pointer' }}>
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <span key={star} onClick={() => setReviewData({ ...reviewData, rating: star })}>
                                                {star <= reviewData.rating ? '⭐' : '☆'}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ marginBottom: '32px' }}>
                                    <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '12px', fontSize: '0.9rem' }}>Your Experience</label>
                                    <textarea
                                        className="glass"
                                        required
                                        placeholder="The flavors were amazing..."
                                        style={{ width: '100%', padding: '16px', borderRadius: '12px', color: 'white', border: '1px solid var(--glass-border)', minHeight: '120px', resize: 'none' }}
                                        value={reviewData.comment}
                                        onChange={e => setReviewData({ ...reviewData, comment: e.target.value })}
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '16px' }}>
                                    <button type="button" onClick={() => setReviewingItem(null)} style={{ flex: 1, background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>Cancel</button>
                                    <button type="submit" className="btn-primary" disabled={submitting} style={{ flex: 2 }}>{submitting ? 'Submitting...' : 'Post Review'}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
