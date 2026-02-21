import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import api from '../../api/api';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
  const [scheduledTime, setScheduledTime] = React.useState('');
  const navigate = useNavigate();

  const handleCheckout = async () => {
    try {
      const orderData = {
        items: cart.map(item => ({
          menuItemId: item._id || item.id,
          qty: item.quantity
        })),
        scheduledAt: scheduledTime ? (() => {
          const [hours, minutes] = scheduledTime.split(':');
          const d = new Date();
          d.setHours(parseInt(hours));
          d.setMinutes(parseInt(minutes));
          d.setSeconds(0);
          return d;
        })() : null
      };

      await api.post('/orders', orderData);
      alert('Order placed successfully! The kitchen has been notified.');
      clearCart();
      navigate('/menu');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to place order. Please try again.');
    }
  };

  if (cart.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <h2 className="display-font" style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Your Cart is <span style={{ color: 'var(--text-muted)' }}>Empty</span></h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Looks like you haven't added anything to your cart yet.</p>
        <Link to="/menu" className="btn-primary" style={{ padding: '12px 32px', textDecoration: 'none', display: 'inline-block' }}>
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h1 className="display-font" style={{ fontSize: '2.5rem', marginBottom: '40px' }}>Your Selection</h1>

      <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 768 ? '1fr 340px' : '1fr', gap: '40px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {cart.map((item) => (
            <div key={item.id} className="glass" style={{ padding: '20px', display: 'flex', gap: '20px', alignItems: 'center' }}>
              <img src={item.imageUrl || item.image || '/placeholder-food.jpg'} alt={item.name} style={{ width: '100px', height: '100px', borderRadius: '12px', objectFit: 'cover' }} />
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{item.name}</h3>
                <span style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>₹{item.price}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  onClick={() => updateQuantity(item._id || item.id, -1)}
                  className="glass"
                  style={{ width: '32px', height: '32px', borderRadius: '50%', color: 'var(--accent-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}
                >
                  -
                </button>
                <span style={{ fontWeight: 600, width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item._id || item.id, 1)}
                  className="glass"
                  style={{ width: '32px', height: '32px', borderRadius: '50%', color: 'var(--accent-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}
                >
                  +
                </button>
              </div>

              <button
                onClick={() => removeFromCart(item._id || item.id)}
                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.2rem', padding: '10px' }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="glass-card" style={{ padding: '32px', height: 'fit-content', position: 'sticky', top: '100px' }}>
          <h2 className="display-font" style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Order Summary</h2>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: 'var(--text-secondary)' }}>
            <span>Subtotal</span>
            <span>₹{cartTotal.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', color: 'var(--text-secondary)' }}>
            <span>Delivery Fee</span>
            <span style={{ color: 'var(--accent-secondary)' }}>FREE</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', marginBottom: '24px' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px' }}>
            <span style={{ fontWeight: 700, fontSize: '1.2rem' }}>Total</span>
            <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--accent-primary)' }}>₹{cartTotal.toFixed(2)}</span>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Schedule for Later (Optional)</label>
            <input
              type="time"
              className="input-field"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              style={{ padding: '10px', fontSize: '0.9rem', width: '100%' }}
            />
          </div>

          <button className="btn-primary" onClick={handleCheckout}>
            Place Order
          </button>

          <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Orders are processed immediately for a premium dining experience.
          </p>
        </div>
      </div>
    </div>
  );
}
