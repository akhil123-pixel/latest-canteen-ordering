import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import api from '../../api/api';
import EmptyState from '../../components/common/EmptyState';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
  const [scheduledTime, setScheduledTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [unavailableItem, setUnavailableItem] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  const handleCheckout = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const orderData = {
        items: cart.map(item => ({
          menuItemId: item._id || item.id,
          qty: item.quantity
        })),
        scheduledAt: scheduledTime ? (() => {
          const [hours, minutes] = scheduledTime.split(':');
          const d = new Date();
          d.setHours(parseInt(hours, 10));
          d.setMinutes(parseInt(minutes, 10));
          d.setSeconds(0);
          return d;
        })() : null
      };

      await api.post('/orders', orderData);
      toast.success('Order placed successfully! Custom tokens generated.');
      // BUG-10 FIX: Only clear cart after confirmed server success
      clearCart();
      navigate('/orders');
    } catch (err) {
      // BUG-05 FIX: Extract specific unavailable item name from backend error
      const message = err.response?.data?.message || '';
      const unavailableMatch = message.match(/Menu item '(.+)' is not available/);
      if (unavailableMatch) {
        const itemName = unavailableMatch[1];
        setUnavailableItem(itemName);
        toast.error(`"${itemName}" is no longer available. Please remove it.`);
      } else {
        toast.error(message || 'Failed to place order.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <EmptyState 
        icon="🛒"
        title="Your Cart is Empty"
        subtitle="You haven't added any premium dishes yet."
        actionText="Browse Menu"
        onAction={() => navigate('/menu')}
      />
    );
  }

  const uniqueCategories = new Set(cart.map(item => item.category)).size;

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-textPrimary tracking-tight mb-2">
          Secure <span className="text-primary">Checkout</span>
        </h1>
        <p className="text-textSecondary">Review your items before finalizing your kmitCanteen order.</p>
      </div>

      {uniqueCategories > 1 && (
        <div className="mb-8 bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg shadow-sm flex items-start gap-4">
          <span className="text-blue-500 text-xl mt-0.5">ℹ️</span>
          <div>
            <h4 className="text-blue-800 font-bold mb-1">Multi-Station Order Detected</h4>
            <p className="text-blue-700 text-sm">
              Your order spans {uniqueCategories} different kitchen categories. It will be seamlessly split into {uniqueCategories} parallel queues behind the scenes—each generating its own unique tracking token!
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {cart.map((item) => (
            <div key={item._id || item.id} className={`card p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 relative md:pr-12 ${unavailableItem === item.name ? 'border-2 border-red-400 bg-red-50' : ''}`}>
              <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                <img 
                  src={item.imageUrl || item.image || '/placeholder-food.png'} 
                  alt={item.name} 
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = '/placeholder-food.png'; }}
                />
              </div>
              
              <div className="flex-1 w-full">
                <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-textPrimary text-lg">{item.name}</h3>
                    <span className="font-extrabold text-textPrimary block sm:hidden">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
                <span className="inline-block px-2 py-0.5 bg-gray-100 text-textSecondary text-xs rounded uppercase font-bold tracking-wider mb-4 border border-gray-200">
                    {item.category}
                </span>
                {/* BUG-05 FIX: Show warning label if this item was flagged as unavailable */}
                {unavailableItem === item.name && (
                  <p className="text-xs text-red-500 mb-2">⚠ This item is no longer available — please remove it</p>
                )}

                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center bg-gray-50 rounded-lg p-1 border border-gray-200 shadow-sm">
                      <button 
                        onClick={() => updateQuantity(item._id || item.id, -1)}
                        className="w-8 h-8 flex items-center justify-center text-textSecondary hover:text-primary font-bold text-lg hover:bg-white rounded-md transition-colors"
                      >−</button>
                      <span className="font-bold text-textPrimary w-8 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item._id || item.id, 1)}
                        className="w-8 h-8 flex items-center justify-center text-textSecondary hover:text-primary font-bold text-lg hover:bg-white rounded-md transition-colors"
                      >+</button>
                    </div>

                    <div className="hidden sm:block text-right">
                        <span className="block text-xs text-textSecondary mb-0.5">₹{item.price} each</span>
                        <span className="font-extrabold text-primary text-lg">₹{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                </div>
              </div>

              <button 
                onClick={() => removeFromCart(item._id || item.id)}
                className="absolute top-4 right-4 text-gray-400 hover:text-error bg-white rounded-full p-2 hover:bg-error/10 transition-colors sm:static sm:p-3"
                title="Remove item"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              </button>
            </div>
          ))}
        </div>

        {/* Order Summary Sticky Card */}
        <div className="lg:col-span-1">
          <div className="card sticky top-[100px] border-t-4 border-t-primary shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
            <h2 className="text-xl font-bold text-textPrimary mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6">
                <div className="flex justify-between text-textSecondary font-medium">
                  <span>Subtotal</span>
                  <span className="text-textPrimary text-right">₹{cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-textSecondary font-medium">
                  <span>Taxes & Fees</span>
                  <span className="text-success font-bold text-right" title="Exclusive student discount applied!">FREE</span>
                </div>
            </div>

            <div className="border-t border-dashed border-gray-300 pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-lg">Total Amount</span>
                <span className="font-black text-2xl text-primary drop-shadow-sm">₹{cartTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="mb-8">
              <label className="label-text">Schedule Pickup Time (Optional)</label>
              <input 
                type="time" 
                className="input-field"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
              />
              <p className="text-xs text-textMuted mt-2">Leave blank to process order immediately.</p>
            </div>

            <button 
                onClick={handleCheckout} 
                disabled={isSubmitting}
                className="w-full btn-primary py-4 text-lg font-extrabold flex items-center justify-center gap-2 shadow-float hover:shadow-[0_15px_30px_rgba(108,99,255,0.3)]"
            >
                {isSubmitting ? (
                    <span className="animate-pulse">Processing...</span>
                ) : (
                    <>Checkout Now <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg></>
                )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
