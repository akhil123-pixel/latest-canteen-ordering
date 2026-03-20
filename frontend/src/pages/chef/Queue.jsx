import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { useToast } from '../../context/ToastContext';
import EmptyState from '../../components/common/EmptyState';

export default function Queue() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileTab, setMobileTab] = useState('pending');
  const toast = useToast();

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const adminIdentity = user ? (user.adminCategory ? `kmitCanteen — ${user.adminCategory} Station` : user.name) : 'Kitchen Admin';

  useEffect(() => {
    fetchOrders();

    // BUG-13 FIX: Auto-reconnecting SSE so queue doesn't go silent on network blip
    let eventSource;
    let reconnectTimeout;
    const token = user ? user.token : '';

    const connectSSE = () => {
      eventSource = new EventSource(`/api/admin/stream?token=${token}`);

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          // Handle student cancellation events — remove the card from the board
          if (data && data.type === 'ORDER_CANCELLED') {
            setOrders(prev => prev.filter(o => (o._id || o.id)?.toString() !== data.orderId));
            toast.info('🚫 An order was cancelled by the student.');
            return;
          }

          // Otherwise treat it as a new incoming order
          const newOrder = data;
          setOrders(prev => {
            const exists = prev.find(o => (o._id || o.id) === (newOrder._id || newOrder.id));
            if (exists) return prev;
            toast.info(`🔔 New order received: #${newOrder.tokenNumber}`);
            return [newOrder, ...prev];
          });
        } catch (err) { }
      };

      eventSource.onerror = () => {
        eventSource.close();
        // Auto-reconnect after 5 seconds
        reconnectTimeout = setTimeout(() => {
          toast.info('Reconnecting to order stream...');
          connectSSE();
        }, 5000);
      };
    };

    connectSSE();

    return () => {
      eventSource?.close();
      clearTimeout(reconnectTimeout);
    };
  }, [user?.token, toast]);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders/active');
      setOrders(response.data.data.orders);
    } catch (err) {
      toast.error('Could not connect to live order feed.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const response = await api.patch(`/orders/${id}/status`, { status: newStatus });
      const updatedOrder = response.data.data.order;

      setOrders(prevOrders => {
        if (newStatus === 'COLLECTED' || newStatus === 'cancelled') {
          return prevOrders.filter(o => (o._id || o.id) !== id);
        }
        return prevOrders.map(o => (o._id || o.id) === id ? {
          ...o,
          status: updatedOrder.status,
          updatedAt: updatedOrder.updatedAt
        } : o);
      });
      toast.success(`Order marked as ${newStatus}`);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update order status';
      toast.error(message);

      // BUG-14 FIX: If the order was already cancelled, remove the stale card from board
      if (err.response?.status === 400 && message.toLowerCase().includes('cancel')) {
        setOrders(prev => prev.filter(o => (o._id || o.id) !== id));
        toast.info('Order was cancelled by the student — removed from queue');
      }
    }
  };

  const filteredOrders = orders.filter(order => {
    const query = searchQuery.toLowerCase();
    const token = String(order.tokenNumber);
    const name = (order.student?.name || '').toLowerCase();
    return token.includes(query) || name.includes(query);
  });

  const columns = [
    { id: 'pending', title: 'Pending', color: 'bg-gray-100', borderCol: 'border-t-gray-400' },
    { id: 'preparing', title: 'Preparing', color: 'bg-orange-50', borderCol: 'border-t-warning' },
    { id: 'ready', title: 'Ready', color: 'bg-green-50', borderCol: 'border-t-success' }
  ];

  if (loading && orders.length === 0) {
      return <div className="text-center py-20 text-gray-400 font-medium animate-pulse">Connecting to kitchen...</div>;
  }

  return (
    <div className="max-w-[1400px] mx-auto pb-8 overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-textPrimary tracking-tight mb-2">
            👨‍🍳 {adminIdentity}
          </h1>
          <p className="text-textSecondary font-medium">Live Order Kanban Queue</p>
        </div>
        <div className="flex gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50">🔍</span>
                <input
                    type="text" placeholder="Search Token..."
                    value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-field pl-10 h-full py-2 shadow-sm"
                />
            </div>
            <button onClick={fetchOrders} className="btn-secondary whitespace-nowrap px-4 py-2 border-gray-200 text-gray-700 hover:bg-gray-100">
                🔄 Sync
            </button>
        </div>
      </div>

      {/* Mobile Tabs */}
      <div className="md:hidden flex overflow-x-auto border-b border-gray-200 mb-6 scrollbar-hide">
        {columns.map(col => (
            <button
                key={col.id}
                onClick={() => setMobileTab(col.id)}
                className={`flex-1 py-3 px-4 text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors border-b-2 ${
                    mobileTab === col.id 
                    ? 'border-primary text-primary' 
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
                {col.title} ({filteredOrders.filter(o => o.status === col.id).length})
            </button>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start h-full">
        {columns.map(col => {
            const colOrders = filteredOrders.filter(o => o.status === col.id);
            return (
                <div key={col.id} className={`rounded-2xl p-5 flex flex-col gap-4 min-h-[500px] border-t-4 border border-x-gray-200 ${col.borderCol} ${col.color} ${mobileTab !== col.id ? 'hidden md:flex' : 'flex'}`}>
                    <div className="flex justify-between items-center px-1">
                        <h2 className="font-extrabold text-lg uppercase tracking-wide text-gray-800">{col.title}</h2>
                        <span className="bg-white/60 text-gray-600 px-3 py-1 rounded-full text-sm font-bold shadow-sm backdrop-blur-md border border-white">
                            {colOrders.length}
                        </span>
                    </div>

                    <div className="flex flex-col gap-4 overflow-y-auto pb-10">
                        {colOrders.length === 0 ? (
                            <div className="text-center py-10 text-sm font-medium text-gray-400 border-2 border-dashed border-gray-300 rounded-xl mb-auto">
                                No {col.title.toLowerCase()} orders
                            </div>
                        ) : (
                            colOrders.map(order => (
                                <div key={order._id || order.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all animate-[slideIn_0.3s_ease-out]">
                                    <div className="flex justify-between items-start mb-4 gap-2">
                                        <div>
                                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                                                {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            <span className="text-2xl font-black text-primary leading-none block">
                                                #{order.tokenNumber}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-bold text-gray-700 truncate max-w-[120px]">{order.student?.name || 'Customer'}</div>
                                            <div className="text-xs font-medium text-gray-500">{order.student?.rollNo || '-'}</div>
                                        </div>
                                    </div>

                                    {/* Items List */}
                                    <div className="bg-gray-50 rounded-lg p-3 mb-4 space-y-2 border border-gray-100">
                                        {order.items.map((item, i) => (
                                            <div key={i} className="flex justify-between items-start flex-col gap-1 sm:flex-row sm:items-center text-sm">
                                                <div className="flex items-center gap-2 font-medium text-gray-800">
                                                    <span className="text-primary font-bold">{item.quantity}x</span> 
                                                    <span className="leading-tight">{item.name}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-2 mt-auto">
                                        {col.id === 'pending' && (
                                            <>
                                                <button onClick={() => updateStatus(order._id || order.id, 'preparing')} className="btn-primary flex-1 min-h-[2.5rem] px-4 py-2 text-sm">Accept</button>
                                                <button onClick={() => updateStatus(order._id || order.id, 'cancelled')} className="btn-secondary text-error border-error/50 hover:bg-error/10 flex-1 min-h-[2.5rem] px-4 py-2 text-sm">Reject</button>
                                            </>
                                        )}
                                        {col.id === 'preparing' && (
                                            <button onClick={() => updateStatus(order._id || order.id, 'ready')} className="btn-primary w-full min-h-[2.5rem] px-4 py-2 text-sm bg-warning hover:bg-yellow-600 shadow-sm hover:shadow-md">
                                                Mark Ready
                                            </button>
                                        )}
                                        {col.id === 'ready' && (
                                            <button onClick={() => updateStatus(order._id || order.id, 'COLLECTED')} className="btn-primary w-full min-h-[2.5rem] px-4 py-2 text-sm bg-success hover:bg-green-600 shadow-sm hover:shadow-md">
                                                Mark Collected
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            );
        })}
      </div>
    </div>
  );
}
