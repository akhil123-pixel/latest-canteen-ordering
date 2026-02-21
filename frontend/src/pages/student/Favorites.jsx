import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { useCart } from '../../context/CartContext';

export default function Favorites() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { addToCart } = useCart();

    useEffect(() => {
        fetchFavorites();
    }, []);

    const fetchFavorites = async () => {
        try {
            const response = await api.get('/user/favorites');
            setItems(response.data.data.favorites);
        } catch (err) {
            setError('Failed to load your favorite items.');
        } finally {
            setLoading(false);
        }
    };

    const toggleFavorite = async (itemId) => {
        try {
            await api.post(`/user/favorites/${itemId}`);
            // Remove from list immediately in the Favorites page
            setItems(items.filter(it => (it._id || it.id) !== itemId));
        } catch (err) {
            console.error('Failed to remove from favorites', err);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Loading your favorites...</div>;

    return (
        <div>
            <div style={{ marginBottom: '40px' }}>
                <h1 className="display-font" style={{ fontSize: '2.5rem', marginBottom: '16px' }}>
                    Your <span style={{ color: 'var(--accent-primary)' }}>Favorites</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px' }}>
                    The dishes you love the most, all in one place.
                </p>
            </div>

            {items.length === 0 ? (
                <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '24px' }}>🍽️</div>
                    <h2 style={{ marginBottom: '12px' }}>No favorites yet</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Go to the menu and tap the heart icon on any dish you like!</p>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '32px'
                }}>
                    {items.map(item => (
                        <div
                            key={item._id || item.id}
                            className="glass-card"
                            style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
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
                                        padding: '6px 12px',
                                        borderRadius: '10px',
                                        fontWeight: 700,
                                        fontSize: '0.8rem',
                                        textTransform: 'uppercase'
                                    }}>
                                        Out of Stock
                                    </div>
                                )}
                                <button
                                    onClick={() => toggleFavorite(item._id || item.id)}
                                    style={{
                                        position: 'absolute',
                                        top: '16px',
                                        left: '16px',
                                        background: 'rgba(239, 68, 68, 0.9)',
                                        border: 'none',
                                        borderRadius: '50%',
                                        width: '40px',
                                        height: '40px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        color: 'white',
                                        fontSize: '1.2rem',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                        transition: 'var(--transition-smooth)'
                                    }}
                                >
                                    ❤️
                                </button>
                            </div>

                            <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                    <h3 style={{ fontSize: '1.25rem' }}>{item.name}</h3>
                                    <span style={{ fontWeight: 700, color: 'var(--accent-secondary)' }}>₹{item.price}</span>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px', flex: 1 }}>
                                    {item.description}
                                </p>
                                <button
                                    className={item.isAvailable ? "btn-primary" : "btn-secondary"}
                                    style={{ cursor: item.isAvailable ? 'pointer' : 'not-allowed', opacity: item.isAvailable ? 1 : 0.6 }}
                                    disabled={!item.isAvailable}
                                    onClick={() => item.isAvailable && addToCart(item)}
                                >
                                    {item.isAvailable ? 'Add to Cart' : 'Out of Stock'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
