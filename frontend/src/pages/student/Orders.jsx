import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/api';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import EmptyState from '../../components/common/EmptyState';

const statusConfig = {
  pending:   { label: 'Order Placed', classes: 'bg-gray-100 text-gray-600'   },
  preparing: { label: 'Preparing',     classes: 'bg-amber-100 text-amber-600' },
  ready:     { label: 'Ready! 🔔',     classes: 'bg-green-100 text-green-600' },
  completed: { label: 'Collected',     classes: 'bg-blue-100 text-blue-600'   },
  cancelled: { label: 'Cancelled',     classes: 'bg-red-100 text-red-500'     },
};

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('active');
    const [reviewingItem, setReviewingItem] = useState(null);
    const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
    const [submitting, setSubmitting] = useState(false);
    const [prevReadyOrders, setPrevReadyOrders] = useState(new Set());
    const [cancelModal, setCancelModal] = useState(null); // { orderId, tokenNumber }
    const [cancelling, setCancelling] = useState(false);

    const { addToCart, clearCart } = useCart();
    const navigate = useNavigate();
    const toast = useToast();

    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
        fetchOrders();
        const interval = setInterval(fetchOrders, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/orders/my');
            const newOrders = response.data.data.orders;
            setOrders(newOrders);

            const currentReadyIds = new Set(
                newOrders.filter(o => o.status === 'ready').map(o => o._id || o.id)
            );

            if ('Notification' in window && Notification.permission === 'granted') {
                newOrders.forEach(order => {
                    const orderId = order._id || order.id;
                    if (order.status === 'ready' && !prevReadyOrders.has(orderId)) {
                        new Notification('🍽️ Order Ready!', {
                            body: `Your kmitCanteen order #${order.tokenNumber} is ready for collection!`,
                        });
                        toast.success(`Order #${order.tokenNumber} is ready!`);
                    }
                });
            }
            setPrevReadyOrders(currentReadyIds);
        } catch (err) {
            toast.error('Failed to load your orders.');
        } finally {
            setLoading(false);
        }
    };

    const handleCollect = async (id) => {
        try {
            await api.patch(`/orders/${id}/status`, { status: 'completed' });
            setOrders(orders.map(o => (o._id || o.id) === id ? { ...o, status: 'completed' } : o));
            toast.success('Order marked as collected. Enjoy your meal!');
        } catch (err) {
            toast.error('Failed to update status.');
        }
    };

    const handleCancelOrder = async () => {
        if (!cancelModal) return;
        setCancelling(true);
        try {
            await api.patch(`/orders/${cancelModal.orderId}/cancel`);
            setOrders(prev =>
                prev.map(o => (o._id || o.id) === cancelModal.orderId ? { ...o, status: 'cancelled' } : o)
            );
            toast.success('Order cancelled successfully.');
            setCancelModal(null);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Could not cancel order.');
        } finally {
            setCancelling(false);
        }
    };

    const handleOrderAgain = (order) => {
        clearCart();
        order.items.forEach(item => {
            for (let i = 0; i < item.quantity; i++) {
                addToCart({
                    _id: item.itemId,
                    name: item.name,
                    price: item.price,
                    imageUrl: item.imageUrl
                });
            }
        });
        toast.info('Items added to cart.');
        navigate('/cart');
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
            toast.success('Review submitted! Thank you.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit review.');
        } finally {
            setSubmitting(false);
        }
    };

    const activeOrders = orders.filter(o => !['completed', 'cancelled'].includes(o.status));
    const pastOrders = orders.filter(o => ['completed', 'cancelled'].includes(o.status));
    
    const displayOrders = activeTab === 'active' ? activeOrders : pastOrders;

    const getTimelineIndex = (status) => {
        switch(status) {
            case 'pending': return 0;
            case 'preparing': return 1;
            case 'ready': return 2;
            case 'completed': return 3;
            default: return -1;
        }
    };

    const StatusTimeline = ({ status }) => {
        if (status === 'cancelled') {
            return (
                <div className="flex items-center gap-2 text-error font-bold bg-error/10 px-4 py-2 rounded-lg w-fit">
                    <span className="line-through">Order Cancelled</span>
                </div>
            );
        }

        const steps = ['Placed', 'Preparing', 'Ready', 'Collected'];
        const currentIndex = getTimelineIndex(status);

        return (
            <div className="flex items-center justify-between w-full max-w-lg mt-4 mb-2">
                {steps.map((step, idx) => {
                    const isCompleted = idx < currentIndex;
                    const isCurrent = idx === currentIndex;
                    
                    let bgCol = "bg-gray-200";
                    let textCol = "text-gray-400";
                    let ring = "";
                    
                    if (isCompleted || isCurrent) {
                        if (step === 'Placed') { bgCol = 'bg-gray-400'; textCol = 'text-gray-700'; }
                        if (step === 'Preparing') { bgCol = 'bg-warning'; textCol = 'text-warning'; if(isCurrent) ring='animate-pulse ring-4 ring-warning/30'; }
                        if (step === 'Ready') { bgCol = 'bg-success'; textCol = 'text-success'; if(isCurrent) ring='animate-bounce ring-4 ring-success/30'; }
                        if (step === 'Collected') { bgCol = 'bg-green-700'; textCol = 'text-green-700'; }
                    }

                    return (
                        <div key={step} className="flex flex-col items-center relative z-10">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] sm:text-xs font-bold transition-all duration-500 shadow-sm ${bgCol} ${ring}`}>
                                {isCompleted ? '✓' : idx + 1}
                            </div>
                            <span className={`text-[10px] sm:text-xs font-bold mt-2 uppercase tracking-wide transition-colors duration-500 ${isCurrent ? textCol : isCompleted ? 'text-gray-500' : 'text-gray-300'}`}>
                                {step}
                            </span>
                            {/* Connector Line */}
                            {idx < steps.length - 1 && (
                                <div className={`absolute top-3 left-6 w-[calc(100vw_-_6rem)] max-w-[120px] sm:max-w-[140px] h-1 -z-10 -mr-2 transition-colors duration-500 ${isCompleted ? bgCol : 'bg-gray-200'}`} style={{ transform: 'translateX(3px)' }}></div>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="max-w-4xl mx-auto pb-12">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-textPrimary tracking-tight mb-2">
                    Your <span className="text-primary">Orders</span>
                </h1>
                <p className="text-textSecondary">Track your live orders or review past culinary experiences.</p>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-8">
                <button 
                    onClick={() => setActiveTab('active')}
                    className={`pb-3 px-6 text-sm font-bold tracking-wide uppercase transition-all ${activeTab === 'active' ? 'text-primary border-b-2 border-primary' : 'text-textSecondary hover:text-gray-800'}`}
                >
                    Active Orders ({activeOrders.length})
                </button>
                <button 
                    onClick={() => setActiveTab('past')}
                    className={`pb-3 px-6 text-sm font-bold tracking-wide uppercase transition-all ${activeTab === 'past' ? 'text-primary border-b-2 border-primary' : 'text-textSecondary hover:text-gray-800'}`}
                >
                    Past Orders
                </button>
            </div>

            {/* Orders List */}
            {loading ? (
                <div className="text-center py-20 text-textSecondary animate-pulse font-medium">Loading your orders...</div>
            ) : displayOrders.length === 0 ? (
                <EmptyState 
                    icon={activeTab === 'active' ? '🥡' : '📜'}
                    title={activeTab === 'active' ? "No active orders" : "No past orders"}
                    subtitle={activeTab === 'active' ? "Place an order to see it tracked here!" : "Your order history will appear here."}
                    actionText="Browse Menu"
                    onAction={() => navigate('/menu')}
                />
            ) : (
                <div className="space-y-6">
                    {displayOrders.map(order => {
                        const uniqueCats = [...new Set(order.items.map(i => i.category || 'Item'))];
                        
                        return (
                            <div key={order._id || order.id} className="card hover:shadow-float transition-all duration-300">
                                {/* Header */}
                                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-sm font-bold text-textSecondary tracking-wider uppercase">Token No.</span>
                                            <span className="text-3xl font-black text-primary bg-primary/10 px-3 py-0.5 rounded-lg border border-primary/20 shadow-sm">{order.tokenNumber}</span>
                                        </div>
                                        <p className="text-xs text-textMuted font-medium">{new Date(order.createdAt).toLocaleString()}</p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {/* Status badge */}
                                        {statusConfig[order.status] && (
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusConfig[order.status].classes}`}>
                                                {statusConfig[order.status].label}
                                            </span>
                                        )}
                                        {uniqueCats.map(cat => (
                                            <span key={cat} className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-gray-100 text-gray-600 border border-gray-200">
                                                {cat}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Timeline */}
                                <div className="bg-gray-50 rounded-xl p-5 mb-6 border border-gray-100 flex items-center justify-center overflow-hidden">
                                    <StatusTimeline status={order.status} />
                                </div>

                                {/* Items */}
                                <div className="space-y-3 mb-6">
                                    {order.items.map((item, i) => (
                                        <div key={i} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                                             <div className="flex items-center gap-3">
                                                <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-bold">{item.quantity}x</span>
                                                <span className={`font-medium ${order.status === 'cancelled' ? 'text-gray-400 line-through' : 'text-textPrimary'}`}>{item.name}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-textSecondary font-medium text-sm">₹{(item.price * item.quantity).toFixed(2)}</span>
                                                {order.status === 'completed' && (
                                                    <button
                                                        onClick={() => setReviewingItem({ menuItemId: item.itemId, orderId: order._id || order.id, name: item.name })}
                                                        className="text-xs font-bold text-primary hover:text-white border border-primary hover:bg-primary px-3 py-1 rounded-md transition-colors"
                                                    >
                                                        Review
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex flex-col sm:flex-row justify-between items-center pt-4 border-t border-gray-100 gap-3">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-textSecondary uppercase tracking-wider font-bold">Total Amount</span>
                                        <span className="text-2xl font-black text-textPrimary">₹{order.total.toFixed(2)}</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                                        {/* Cancel — only for pending orders */}
                                        {order.status === 'pending' && (
                                            <button
                                                onClick={() => setCancelModal({ orderId: order._id || order.id, tokenNumber: order.tokenNumber })}
                                                className="flex-1 sm:flex-none py-2 px-4 rounded-xl border-2 border-red-400 text-red-500 font-semibold text-sm hover:bg-red-500 hover:text-white transition-all duration-200 flex items-center justify-center gap-2"
                                            >
                                                ✕ Cancel Order
                                            </button>
                                        )}
                                        <button onClick={() => handleOrderAgain(order)} className="flex-1 sm:flex-none btn-secondary py-2 text-sm">
                                            Reorder
                                        </button>
                                        {order.status === 'ready' && (
                                            <button onClick={() => handleCollect(order._id || order.id)} className="flex-1 sm:flex-none btn-primary py-2 text-sm shadow-[0_4px_14px_0_rgb(34,197,94,0.39)]">
                                                Mark Collected
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Cancel Order Confirmation Modal */}
            {cancelModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                        <h3 className="text-lg font-bold text-gray-800">Cancel Order?</h3>
                        <p className="text-sm text-gray-500 mt-2">
                            Are you sure you want to cancel Token <strong className="text-gray-800">#{cancelModal.tokenNumber}</strong>? This action cannot be undone.
                        </p>
                        <div className="flex gap-3 mt-5">
                            <button
                                onClick={() => setCancelModal(null)}
                                disabled={cancelling}
                                className="flex-1 py-2 rounded-xl border border-gray-300 text-gray-600 font-medium hover:bg-gray-50 transition-all"
                            >
                                Keep Order
                            </button>
                            <button
                                onClick={handleCancelOrder}
                                disabled={cancelling}
                                className="flex-1 py-2 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-all disabled:opacity-60"
                            >
                                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Review Modal */}
            {reviewingItem && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[24px] max-w-sm w-full p-8 shadow-2xl animate-[slideIn_0.2s_ease-out] z-50">
                        <h3 className="text-2xl font-bold text-textPrimary mb-2">Rate your meal</h3>
                        <p className="text-textSecondary text-sm mb-6">How was the <strong className="text-textPrimary">{reviewingItem.name}</strong>?</p>

                        <form onSubmit={handleReviewSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-textSecondary mb-3">Your Rating</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button 
                                            key={star} type="button" 
                                            onClick={() => setReviewData({ ...reviewData, rating: star })}
                                            className="text-3xl hover:scale-110 transition-transform focus:outline-none"
                                        >
                                            {star <= reviewData.rating ? '⭐' : <span className="text-gray-300">★</span>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-textSecondary mb-2">Thoughts (Optional)</label>
                                <textarea
                                    className="input-field w-full min-h-[100px] resize-none"
                                    placeholder="Tell us what you loved..."
                                    value={reviewData.comment}
                                    onChange={e => setReviewData({ ...reviewData, comment: e.target.value })}
                                />
                            </div>

                            <div className="flex gap-3">
                                <button type="button" onClick={() => setReviewingItem(null)} className="flex-1 py-3 text-textSecondary font-bold hover:bg-gray-100 rounded-btn transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submitting} className="flex-1 btn-primary py-3">
                                    {submitting ? 'Sending...' : 'Post Review'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
