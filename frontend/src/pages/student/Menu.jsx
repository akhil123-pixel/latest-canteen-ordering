import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/api';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { CardSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function Menu() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [favorites, setFavorites] = useState([]);
  
  const { cart, addToCart, updateQuantity, cartCount, cartTotal } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [menuRes, favRes] = await Promise.all([
          api.get('/menu'),
          api.get('/user/favorites').catch(() => ({ data: { data: { favorites: [] } } }))
        ]);
        setItems(menuRes.data.data.items);
        if (favRes.data?.data?.favorites) {
            setFavorites(favRes.data.data.favorites.map(f => f._id || f.id));
        }
      } catch (err) {
        toast.error('Failed to load menu items.');
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  const toggleFavorite = async (e, itemId) => {
    e.stopPropagation();
    try {
      const response = await api.post(`/user/favorites/${itemId}`);
      if (response.data.data.isFavorite) {
        setFavorites([...favorites, itemId]);
        toast.success('Added to favorites');
      } else {
        setFavorites(favorites.filter(id => id !== itemId));
      }
    } catch (err) {
      toast.error('Could not update favorites');
    }
  };

  const categories = ['All', 'Fastfood', 'Drinks', 'Snacks'];
  
  const filteredItems = activeCategory === 'All'
    ? items
    : items.filter(item => item.category === activeCategory);

  const getCartQuantity = (itemId) => {
      const found = cart.find(c => (c.id || c._id) === itemId);
      return found ? found.quantity : 0;
  };

  return (
    <div className="relative pb-24">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold text-textPrimary tracking-tight mb-3">
          Explore <span className="text-primary">kmitCanteen</span>
        </h1>
        <p className="text-textSecondary text-lg max-w-2xl">
          Discover a diverse culinary selection curated strictly for the KMIT campus. 
          Tap, customize, and order instantly.
        </p>
      </div>

      {/* Sticky Category Tabs */}
      <div className="sticky top-[73px] z-40 bg-background/90 backdrop-blur-md pt-2 pb-4 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`whitespace-nowrap px-6 py-2.5 rounded-pill font-semibold text-sm transition-all duration-300 shadow-sm
                ${activeCategory === category 
                  ? 'bg-primary text-white shadow-md transform scale-105' 
                  : 'bg-white text-textSecondary hover:bg-primary/10 hover:text-primary'
                }`}
            >
              {category === 'Fastfood' ? '🍔 ' : category === 'Drinks' ? '🥤 ' : category === 'Snacks' ? '🍿 ' : '✨ '}
              {category}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 p-4">
            <CardSkeleton /><CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
      ) : filteredItems.length === 0 ? (
        <EmptyState 
            icon="📭"
            title="No items found" 
            subtitle={`We couldn't find any items in the ${activeCategory} category.`}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 p-4">
          {filteredItems.map(item => {
            const itemId = item._id || item.id;
            const quantity = getCartQuantity(itemId);

            const categoryColor =
              item.category === 'Fastfood' ? 'bg-orange-500' :
              item.category === 'Drinks'   ? 'bg-blue-500'   :
              item.category === 'Snacks'   ? 'bg-yellow-500' :
              'bg-gray-600';

            return (
              <div
                key={itemId}
                className="relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-t-4 hover:border-[#6C63FF] bg-white border border-gray-100 flex flex-col"
              >
                {/* Unavailable overlay */}
                {!item.isAvailable && (
                  <div className="absolute inset-0 bg-white/70 rounded-2xl flex items-center justify-center z-10">
                    <span className="text-gray-500 font-medium text-xs text-center px-2">Currently Unavailable</span>
                  </div>
                )}

                {/* Image Container */}
                <div className="relative w-full h-48 overflow-hidden bg-gray-100">
                  <img
                    src={item.imageUrl || item.image || '/placeholder-food.png'}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                    onError={(e) => { e.target.src = '/placeholder-food.png'; }}
                  />

                  {/* Gradient overlay */}
                  <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/70 to-transparent flex items-end justify-between p-3">
                    <span className={`text-white font-bold text-xs px-2 py-0.5 rounded-full tracking-wide ${categoryColor}`}>
                      ₹{item.price}
                    </span>
                  </div>

                  {/* Favourite button */}
                  <button
                    onClick={(e) => toggleFavorite(e, itemId)}
                    className="absolute top-2 right-2 p-1.5 bg-white/80 backdrop-blur-md rounded-full shadow-sm hover:bg-white hover:scale-110 transition-all text-base leading-none"
                  >
                    {favorites.includes(itemId) ? '❤️' : '🤍'}
                  </button>
                </div>

                {/* Info section */}
                <div className="p-3 flex flex-col flex-1">
                  <h3 className="font-bold text-gray-800 text-base truncate">{item.name}</h3>

                  {/* Rating + prep time */}
                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                    <span className="text-green-500 font-bold text-xs">⭐ {item.rating || '4.2'}</span>
                    <span className="text-gray-300">•</span>
                    <span className="text-xs">5–10 mins</span>
                  </div>

                  <p className="text-xs text-gray-400 mt-1 truncate">
                    {item.description || item.category || 'Fresh & delicious'}
                  </p>

                  {/* CTA */}
                  {item.isAvailable && (
                    <div className="mt-3">
                      {quantity > 0 ? (
                        <div className="flex items-center justify-between bg-[#6C63FF] rounded-xl px-3 py-1">
                          <button
                            onClick={() => updateQuantity(itemId, -1)}
                            className="text-white font-bold text-lg w-6 h-6 flex items-center justify-center hover:opacity-80 transition-opacity"
                          >−</button>
                          <span className="text-white font-bold text-sm">{quantity}</span>
                          <button
                            onClick={() => updateQuantity(itemId, 1)}
                            className="text-white font-bold text-lg w-6 h-6 flex items-center justify-center hover:opacity-80 transition-opacity"
                          >+</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(item)}
                          className="w-full py-2 rounded-xl border-2 border-[#6C63FF] text-[#6C63FF] font-semibold text-sm hover:bg-[#6C63FF] hover:text-white transition-all duration-200"
                        >
                          Add to Cart
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Cart Button (Swiggy Style) */}
      {cartCount > 0 && (
         <button 
            onClick={() => navigate('/cart')}
            className="fixed bottom-6 right-6 z-50 bg-success text-white px-6 py-4 rounded-full shadow-float flex items-center gap-4 hover:scale-105 transition-transform duration-300"
         >
            <div className="flex flex-col items-start leading-tight">
                <span className="font-bold text-sm">{cartCount} {cartCount === 1 ? 'Item' : 'Items'}</span>
                <span className="text-white/80 text-xs font-medium">₹{cartTotal}</span>
            </div>
            <div className="w-px h-8 bg-white/30 mx-2"></div>
            <span className="font-bold tracking-wide flex items-center gap-2">
                View Cart 
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"></path></svg>
            </span>
         </button>
      )}
    </div>
  );
}
