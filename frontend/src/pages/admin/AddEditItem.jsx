import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/api';
import { useToast } from '../../context/ToastContext';

export default function AddEditItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isEdit = !!id;
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    description: '',
    image: null,
    imageUrl: '',
    isAvailable: true
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetchItem();
    } else if (user.adminCategory) {
      setFormData(prev => ({ ...prev, category: user.adminCategory }));
    }
  }, [id]);

  const fetchItem = async () => {
    try {
      const response = await api.get('/menu');
      const item = response.data.data.items.find(it => (it._id || it.id) === id);
      if (item) {
        setFormData({
          name: item.name,
          price: item.price,
          category: item.category,
          description: item.description || '',
          image: null,
          imageUrl: item.imageUrl || '',
          isAvailable: item.isAvailable
        });
      } else {
        toast.error('Item not found');
        navigate('/admin/menu');
      }
    } catch (err) {
      toast.error('Failed to fetch item details');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
      const file = e.target.files[0];
      if (file) {
          if (file.size > 5 * 1024 * 1024) {
              toast.error('Image size must be less than 5MB');
              return;
          }
          setFormData(prev => ({ ...prev, image: file }));
      }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    // Fallback category if empty and user has one
    const finalCategory = user.adminCategory || formData.category;
    if (!finalCategory) {
        toast.error('Category is required');
        setSaving(false);
        return;
    }

    const data = new FormData();
    data.append('name', formData.name);
    data.append('price', formData.price);
    data.append('category', finalCategory);
    data.append('description', formData.description);
    data.append('isAvailable', formData.isAvailable);
    if (formData.image) {
      data.append('image', formData.image);
    }

    try {
      if (isEdit) {
        await api.patch(`/admin/menu/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Menu item updated successfully!');
      } else {
        await api.post('/admin/menu', data, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('New menu item created!');
      }
      navigate('/admin/menu');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto py-20 text-center text-gray-500 animate-pulse font-medium">Fetching item details...</div>;

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <button
        onClick={() => navigate('/admin/menu')}
        className="flex items-center gap-2 text-textSecondary hover:text-primary font-bold mb-6 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        Back to Manager
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-black text-textPrimary tracking-tight mb-2">
          {isEdit ? 'Edit Menu Item' : 'Create Menu Item'}
        </h1>
        <p className="text-textSecondary font-medium">
          {isEdit ? 'Update details for this digital menu listing.' : 'Introduce a new dish to your station\'s menu.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-5">
        <div className="flex flex-col md:flex-row gap-10">
            {/* Left Col: Image Upload */}
            <div className="w-full md:w-1/3 shrink-0">
                <label className="block text-sm font-bold text-gray-700 mb-3 block">Item Image</label>
                
                <div className="relative w-full h-48 max-w-xs rounded-xl overflow-hidden bg-gray-50 border-2 border-dashed border-gray-300 group hover:border-primary transition-colors cursor-pointer flex flex-col items-center justify-center">
                    {(formData.image || formData.imageUrl) ? (
                        <>
                            <img
                                src={formData.image ? URL.createObjectURL(formData.image) : (formData.imageUrl || '/placeholder-food.png')}
                                alt="Preview"
                                className="w-full h-full object-contain"
                                onError={(e) => { e.target.src = '/placeholder-food.png'; }}
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                <span className="text-white font-bold text-sm bg-white/20 px-4 py-2 rounded-full border border-white/30 shadow-md">Change Photo</span>
                            </div>
                        </>
                    ) : (
                        <div className="text-center p-6 flex flex-col items-center gap-3">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            </div>
                            <div className="text-sm font-bold text-gray-500 group-hover:text-primary transition-colors">Click to upload</div>
                            <div className="text-xs text-gray-400">JPG, PNG up to 5MB</div>
                        </div>
                    )}
                    <input
                        type="file"
                        accept="image/*"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={handleImageChange}
                    />
                </div>
            </div>

            {/* Right Col: Details */}
            <div className="flex-1 w-full space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Item Name <span className="text-error">*</span></label>
                        <input
                            type="text" required
                            className="input-field bg-gray-50"
                            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. Classic Margherita Pizza"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Price <span className="text-error">*</span></label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-500">₹</span>
                            <input
                                type="number" step="0.01" min="0" required
                                className="input-field pl-8 bg-gray-50"
                                value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })}
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 flex justify-between">
                        Category <span className="text-error">*</span>
                    </label>
                    <div className="relative group">
                        <input
                            type="text" required
                            disabled={!!user.adminCategory}
                            className={`input-field bg-gray-50 ${!!user.adminCategory ? 'cursor-not-allowed opacity-80 text-gray-500 font-medium' : ''}`}
                            value={user.adminCategory || formData.category}
                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                            placeholder="e.g. Fastfood"
                        />
                        {!!user.adminCategory && (
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none group-hover:opacity-100 opacity-0 transition-opacity whitespace-nowrap bg-black/80 text-white text-[10px] font-bold px-2 py-1 rounded hidden sm:block">
                                Locked to your assigned station
                            </div>
                        )}
                        {!!user.adminCategory && (
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                🔒
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                    <textarea
                        className="input-field bg-gray-50 min-h-[120px] resize-y"
                        value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Describe the flavors, ingredients, and presentation..."
                    />
                </div>

                <div className="pt-2">
                    <label className="flex items-center gap-3 cursor-pointer p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-gray-100 transition-colors">
                        <div className="relative flex items-center">
                            <input 
                                type="checkbox" className="sr-only peer" 
                                checked={formData.isAvailable}
                                onChange={e => setFormData({ ...formData, isAvailable: e.target.checked })}
                            />
                            <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-success shadow-inner"></div>
                        </div>
                        <div>
                            <span className="text-sm font-bold text-textPrimary block leading-tight">Currently Available</span>
                            <span className="text-xs text-textSecondary font-medium">Turn off to temporarily hide this item from the student menu.</span>
                        </div>
                    </label>
                </div>
            </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-100 flex justify-end gap-4">
            <button
                type="button"
                className="btn-secondary px-8"
                onClick={() => navigate('/admin/menu')}
            >
                Cancel
            </button>
            <button
                type="submit"
                disabled={saving}
                className="btn-primary px-10 shadow-float"
            >
                {saving ? (
                    <span className="flex items-center gap-2 animate-pulse">
                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Saving...
                    </span>
                ) : (
                    isEdit ? 'Save Changes' : 'Create Item'
                )}
            </button>
        </div>
      </form>
    </div>
  );
}
