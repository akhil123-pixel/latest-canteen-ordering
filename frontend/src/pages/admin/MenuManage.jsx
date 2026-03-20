import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { CardSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function MenuManage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null); // track which item is pending delete
  const navigate = useNavigate();
  const toast = useToast();

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const adminIdentity = user.adminCategory ? `${user.adminCategory} Manager` : 'Menu Manager';

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await api.get('/menu');
      const allItems = response.data.data.items;
      
      if (user && user.adminCategory) {
        setItems(allItems.filter(item => item.category && item.category.toLowerCase() === user.adminCategory.toLowerCase()));
      } else {
        setItems(allItems);
      }
    } catch (err) {
      toast.error('Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (id) => {
    setConfirmDeleteId(id); // show inline confirmation
  };

  const cancelDelete = () => {
    setConfirmDeleteId(null);
  };

  const executeDelete = async (id, name) => {
    setConfirmDeleteId(null);
    try {
      await api.delete(`/admin/menu/${id}`);
      setItems(prev => prev.filter(item => (item._id || item.id) !== id));
      toast.success(`"${name}" has been deleted.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete item.');
    }
  };

  const toggleAvailability = async (id, currentStatus, name) => {
    try {
      // Backend route is PATCH /admin/menu/:id
      await api.patch(`/admin/menu/${id}`, { isAvailable: !currentStatus });
      setItems(prev => prev.map(item =>
        (item._id || item.id) === id ? { ...item, isAvailable: !currentStatus } : item
      ));
      toast.success(`"${name}" is now ${!currentStatus ? 'Available' : 'Unavailable'}.`);
    } catch (err) {
      toast.error('Failed to update availability.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-textPrimary tracking-tight mb-2">
            👨‍🍳 {adminIdentity}
          </h1>
          <p className="text-textSecondary font-medium">Add, edit, or manage digital menu items for your station.</p>
        </div>
        <button
          onClick={() => navigate('/admin/menu/add')}
          className="btn-primary shadow-float flex items-center gap-2 whitespace-nowrap"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
          Add New Item
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
      ) : items.length === 0 ? (
        <EmptyState 
            icon="🍽️"
            title="Your menu is empty"
            subtitle="Start building your digital menu by adding your first dish."
            actionText="Add Item"
            onAction={() => navigate('/admin/menu/add')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map(item => {
                const itemId = item._id || item.id;
                const isPendingDelete = confirmDeleteId === itemId;
                return (
                    <div key={itemId} className={`bg-white rounded-card border border-gray-100 overflow-hidden flex flex-col group transition-all duration-300 ${!item.isAvailable ? 'opacity-75' : 'hover:shadow-float shadow-sm'}`}>
                        <div className="relative w-full h-36 overflow-hidden bg-gray-100 shrink-0 flex items-center justify-center">
                            <span className="absolute text-3xl">🍽️</span>
                            <img 
                                src={item.imageUrl || item.image || '/placeholder-food.png'} 
                                alt={item.name} 
                                className={`relative z-10 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${!item.isAvailable ? 'grayscale opacity-60' : ''}`}
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                            {!item.isAvailable && (
                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center backdrop-blur-[1px]">
                                    <span className="bg-black/70 text-white px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-widest border border-white/20 shadow-md">
                                        Unavailable
                                    </span>
                                </div>
                            )}
                            <div className="absolute top-3 right-3 px-2 py-1 bg-white/90 backdrop-blur-md rounded border border-gray-100 shadow-sm font-bold text-[10px] uppercase tracking-wider text-primary">
                                {item.category}
                            </div>
                        </div>

                        <div className="p-5 flex flex-col flex-1">
                            <div className="flex justify-between items-start mb-2 gap-2">
                                <h3 className={`font-bold text-lg leading-tight line-clamp-2 ${!item.isAvailable ? 'text-gray-500' : 'text-textPrimary'}`}>{item.name}</h3>
                                <span className={`font-black text-lg shrink-0 ${!item.isAvailable ? 'text-gray-400' : 'text-success'}`}>₹{item.price}</span>
                            </div>
                            
                            <p className="text-textSecondary text-xs line-clamp-2 mb-4 flex-1">
                                {item.description || "No description provided."}
                            </p>

                            <div className="mt-auto flex flex-col gap-3">
                                {/* Availability Toggle */}
                                <label className="flex items-center justify-between cursor-pointer bg-gray-50 p-2 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors">
                                    <span className="text-xs font-bold text-gray-600 uppercase tracking-wide">In Stock</span>
                                    <div className="relative">
                                        <input 
                                            type="checkbox" 
                                            className="sr-only peer" 
                                            checked={item.isAvailable}
                                            onChange={() => toggleAvailability(itemId, item.isAvailable, item.name)}
                                        />
                                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-success shadow-inner"></div>
                                    </div>
                                </label>

                                {/* Inline Delete Confirmation */}
                                {isPendingDelete ? (
                                    <div className="flex flex-col gap-2 p-3 bg-red-50 border border-red-200 rounded-lg animate-pulse-once">
                                        <p className="text-xs font-bold text-red-700 text-center">Delete "{item.name}"?</p>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => executeDelete(itemId, item.name)}
                                                className="flex-1 bg-error text-white py-1.5 rounded-lg font-bold text-xs hover:bg-red-700 transition-colors"
                                            >
                                                Yes, Delete
                                            </button>
                                            <button
                                                onClick={cancelDelete}
                                                className="flex-1 bg-gray-100 text-gray-700 py-1.5 rounded-lg font-bold text-xs hover:bg-gray-200 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    /* Actions */
                                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                                        <button 
                                            onClick={() => navigate(`/admin/menu/edit/${itemId}`)}
                                            className="flex-1 bg-primary/10 text-primary py-2 rounded-lg font-bold text-xs hover:bg-primary hover:text-white transition-colors flex items-center justify-center gap-2"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                                            Edit
                                        </button>
                                        <button 
                                            onClick={() => confirmDelete(itemId)}
                                            className="flex-none bg-error/10 text-error p-2 rounded-lg hover:bg-error hover:text-white transition-colors"
                                            title="Delete Item"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
      )}
    </div>
  );
}

