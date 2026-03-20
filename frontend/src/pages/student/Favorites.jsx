import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { useCart } from '../../context/CartContext';
import EmptyState from '../../components/common/EmptyState';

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
            setItems(items.filter(it => (it._id || it.id) !== itemId));
        } catch (err) {
            console.error('Failed to remove from favorites', err);
        }
    };

    if (loading) return <div className="text-center py-24 text-textSecondary animate-pulse font-medium">Loading your favorites...</div>;

    return (
        <div className="max-w-7xl mx-auto pb-12">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-textPrimary tracking-tight mb-2">
                    Your <span className="text-primary">Favorites</span>
                </h1>
                <p className="text-textSecondary text-lg max-w-2xl">
                    The dishes you love the most, all in one place.
                </p>
            </div>

            {items.length === 0 ? (
                <EmptyState 
                    icon="🍽️"
                    title="No favorites yet"
                    subtitle="Go to the menu and tap the heart icon on any dish you like!"
                />
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {items.map(item => (
                        <div
                            key={item._id || item.id}
                            className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-float transition-all duration-300"
                        >
                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                                <img
                                    src={item.imageUrl || item.image || '/placeholder-food.png'}
                                    alt={item.name}
                                    className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${!item.isAvailable ? 'opacity-40 grayscale' : ''}`}
                                    onError={(e) => { e.target.src = '/placeholder-food.png'; }}
                                />
                                {!item.isAvailable && (
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px]">
                                        <span className="bg-black/80 text-white px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-widest shadow-lg border border-white/20">
                                            Out of Stock
                                        </span>
                                    </div>
                                )}
                                <button
                                    onClick={() => toggleFavorite(item._id || item.id)}
                                    className="absolute top-3 left-3 p-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm hover:bg-white hover:scale-110 transition-all text-lg"
                                >
                                    ❤️
                                </button>
                            </div>

                            <div className="p-5 flex flex-col flex-1">
                                <div className="flex justify-between items-start mb-2 gap-2">
                                    <h3 className="font-bold text-textPrimary text-lg leading-tight line-clamp-2">{item.name}</h3>
                                    <span className="font-extrabold text-success text-lg shrink-0">₹{item.price}</span>
                                </div>
                                <p className="text-textSecondary text-sm line-clamp-2 mb-4 flex-1">
                                    {item.description || "A delicious treat freshly prepared in our kitchens."}
                                </p>
                                <div className="mt-auto pt-4 border-t border-gray-100">
                                    <button
                                        className={`w-full ${item.isAvailable ? "btn-primary" : "bg-gray-100 text-gray-400 font-semibold rounded-btn cursor-not-allowed"}`}
                                        disabled={!item.isAvailable}
                                        onClick={() => item.isAvailable && addToCart(item)}
                                    >
                                        {item.isAvailable ? 'Add to Cart' : 'Out of Stock'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
