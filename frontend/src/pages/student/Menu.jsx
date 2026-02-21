import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { useCart } from '../../context/CartContext';

export default function Menu() {
  const [items, setItems] = useState([]);
  const [kitchenLoad, setKitchenLoad] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [menuRes, loadRes] = await Promise.all([
          api.get('/menu'),
          api.get('/orders/load')
        ]);
        setItems(menuRes.data.data.items);
        setKitchenLoad(loadRes.data.data.estimatedWaitMinutes);
      } catch (err) {
        setError('Failed to load menu items. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
    fetchFavorites();

    const interval = setInterval(async () => {
      try {
        const res = await api.get('/orders/load');
        setKitchenLoad(res.data.data.estimatedWaitMinutes);
      } catch (e) { }
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await api.get('/user/favorites');
      setFavorites(response.data.data.favorites.map(f => f._id || f.id));
    } catch (err) {
      console.error('Failed to load favorites', err);
    }
  };

  const fetchReviews = async (itemId) => {
    setLoadingReviews(true);
    try {
      const response = await api.get(`/reviews/item/${itemId}`);
      setReviews(response.data.data.reviews);
    } catch (err) {
      console.error('Failed to load reviews', err);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    if (selectedItem) {
      fetchReviews(selectedItem._id || selectedItem.id);
    }
  }, [selectedItem]);

  const toggleFavorite = async (e, itemId) => {
    e.stopPropagation();
    try {
      const response = await api.post(`/user/favorites/${itemId}`);
      if (response.data.data.isFavorite) {
        setFavorites([...favorites, itemId]);
      } else {
        setFavorites(favorites.filter(id => id !== itemId));
      }
    } catch (err) {
      console.error('Failed to toggle favorite', err);
    }
  };

  const categories = ['All', ...new Set(items.map(item => item.category))];

  const filteredItems = activeCategory === 'All'
    ? items
    : items.filter(item => item.category === activeCategory);

  if (loading) return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Loading our exquisite menu...</div>;
  if (error) return <div style={{ textAlign: 'center', padding: '100px', color: '#ef4444' }}>{error}</div>;

  return (
    <div>
      <div style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', gap: '20px' }}>
          <h1 className="display-font" style={{ fontSize: '2.5rem' }}>
            Explore Our <span style={{ color: 'var(--accent-primary)' }}>Exquisite Menu</span>
          </h1>
          <div className="glass" style={{ padding: '12px 24px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', minWidth: '200px', borderLeft: '4px solid var(--accent-primary)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700 }}>Kitchen Load</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
              <div className="badge-glow" style={{ width: '10px', height: '10px', borderRadius: '50%', background: kitchenLoad > 30 ? '#ff4d4d' : '#2ecc71' }}></div>
              <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'white', letterSpacing: '-0.02em' }}>~{kitchenLoad} min</span>
            </div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>Estimated Wait</span>
          </div>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px' }}>
          Indulge in our curated selection of premium dishes, prepared with the finest ingredients and culinary expertise.
        </p>
      </div>

      {/* Category Tabs */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '40px',
        overflowX: 'auto',
        paddingBottom: '8px',
        scrollbarWidth: 'none'
      }}>
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`category-pill ${activeCategory === category ? 'active' : ''}`}
            style={{ flexShrink: 0 }}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '32px'
      }}>
        {filteredItems.map(item => (
          <div
            key={item._id || item.id}
            className="glass-card"
            style={{ display: 'flex', flexDirection: 'column', height: '100%', cursor: 'pointer' }}
            onClick={() => setSelectedItem(item)}
          >
            <div style={{ position: 'relative', height: '220px', borderRadius: '20px 20px 0 0', overflow: 'hidden' }}>
              <img
                src={item.imageUrl || item.image || '/placeholder-food.jpg'}
                alt={item.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: item.isAvailable ? 1 : 0.4 }}
              />
              {!item.isAvailable && (
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  background: 'rgba(0,0,0,0.7)',
                  color: 'white',
                  padding: '8px 16px',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  textTransform: 'uppercase',
                  border: '1px solid rgba(255,255,255,0.2)'
                }}>
                  Out of Stock
                </div>
              )}
              <button
                onClick={(e) => toggleFavorite(e, item._id || item.id)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  left: '16px',
                  background: favorites.includes(item._id || item.id) ? 'rgba(239, 68, 68, 0.9)' : 'rgba(0,0,0,0.4)',
                  backdropFilter: 'blur(8px)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  transition: 'var(--transition-smooth)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}
              >
                {favorites.includes(item._id || item.id) ? '❤️' : '🤍'}
              </button>
              <div style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                padding: '6px 12px',
                borderRadius: '12px',
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(4px)',
                color: 'white',
                fontSize: '0.8rem',
                fontWeight: 700
              }}>
                ⭐ {item.rating}
              </div>
            </div>

            <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>{item.name}</h3>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>
                  ₹{item.price}
                </span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '24px', flex: 1 }}>
                {item.description}
              </p>

              <button
                className={item.isAvailable ? "btn-primary" : "btn-secondary"}
                style={{ padding: '12px', cursor: item.isAvailable ? 'pointer' : 'not-allowed', opacity: item.isAvailable ? 1 : 0.6 }}
                disabled={!item.isAvailable}
                onClick={(e) => {
                  e.stopPropagation();
                  if (item.isAvailable) addToCart(item);
                }}
              >
                {item.isAvailable ? 'Add to Cart' : 'Temporarily Unavailable'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(8px)',
          zIndex: 2000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }} onClick={() => setSelectedItem(null)}>
          <div className="glass-card" style={{
            maxWidth: '800px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            display: 'grid',
            gridTemplateColumns: window.innerWidth > 600 ? '1fr 1fr' : '1fr',
            background: 'var(--bg-secondary)',
            padding: 0
          }} onClick={e => e.stopPropagation()}>
            <div style={{ height: '100%', minHeight: '300px' }}>
              <img src={selectedItem.imageUrl || selectedItem.image || '/placeholder-food.jpg'} alt={selectedItem.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ padding: '40px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ marginBottom: '24px' }}>
                <span style={{ color: 'var(--accent-primary)', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.1em' }}>
                  {selectedItem.category}
                </span>
                <h2 className="display-font" style={{ fontSize: '2.5rem', marginTop: '8px' }}>{selectedItem.name}</h2>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>₹{selectedItem.price}</span>
                <span style={{ color: 'var(--text-muted)' }}>|</span>
                <span style={{ color: 'var(--text-primary)' }}>⭐ {selectedItem.rating || 'New'}</span>
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: '1.7', marginBottom: '32px' }}>
                {selectedItem.description}
              </p>

              <div style={{ flex: 1, marginBottom: '24px', overflowY: 'auto', maxHeight: '200px', borderTop: '1px solid var(--glass-border)', paddingTop: '24px' }}>
                <h4 style={{ marginBottom: '16px', color: 'var(--text-primary)' }}>Student Reviews</h4>
                {loadingReviews ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading reviews...</p>
                ) : reviews.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No reviews yet. Be the first to try it!</p>
                ) : (
                  reviews.map((rev, i) => (
                    <div key={i} style={{ marginBottom: '16px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{rev.studentId?.name || 'Student'}</span>
                        <span style={{ color: 'var(--accent-primary)', fontSize: '0.85rem' }}>{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <button
                className={selectedItem.isAvailable ? "btn-primary" : "btn-secondary"}
                style={{ fontSize: '1.1rem', padding: '16px', cursor: selectedItem.isAvailable ? 'pointer' : 'not-allowed', opacity: selectedItem.isAvailable ? 1 : 0.6 }}
                disabled={!selectedItem.isAvailable}
                onClick={() => {
                  if (selectedItem.isAvailable) {
                    addToCart(selectedItem);
                    setSelectedItem(null);
                  }
                }}
              >
                {selectedItem.isAvailable ? `Add ${selectedItem.name} to Cart` : 'Out of Stock'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
