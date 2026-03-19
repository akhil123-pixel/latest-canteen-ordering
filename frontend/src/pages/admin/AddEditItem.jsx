import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/api';

export default function AddEditItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    description: '',
    image: null,
    imageUrl: '', // Existing image URL from DB
    isAvailable: true
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      fetchItem();
    }
  }, [id]);

  const fetchItem = async () => {
    try {
      // We can get all menu items and find the one, or add a single item GET endpoint
      // For now, let's fetch all and filter to keep it simple, or assume we can GET /api/admin/menu/:id
      // Actually, standard practice is a single GET. Let's try GET /menu and filter.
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
        setError('Item not found');
      }
    } catch (err) {
      setError('Failed to fetch item details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const data = new FormData();
    data.append('name', formData.name);
    data.append('price', formData.price);
    data.append('category', user.adminCategory || formData.category);
    data.append('description', formData.description);
    data.append('isAvailable', formData.isAvailable);
    if (formData.image) {
      data.append('image', formData.image);
    }

    try {
      if (isEdit) {
        await api.patch(`/admin/menu/${id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/admin/menu', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      navigate('/admin/menu');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ color: 'white', padding: '40px' }}>Loading item data...</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <button
        onClick={() => navigate('/admin/menu')}
        style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}
      >
        ← Back to Manager
      </button>

      <h1 className="display-font" style={{ fontSize: '2.5rem', marginBottom: '12px' }}>
        {isEdit ? 'Edit' : 'Add New'} <span style={{ color: 'var(--accent-primary)' }}>Menu Item</span>
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '40px' }}>
        {isEdit ? 'Update the details for this dish.' : 'Create a new culinary masterpiece for your guests.'}
      </p>

      {error && <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', marginBottom: '24px' }}>{error}</div>}

      <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
          <div>
            <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '0.9rem' }}>Item Name</label>
            <input
              type="text"
              required
              className="glass"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', color: 'white', border: '1px solid var(--glass-border)' }}
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Truffle Pasta"
            />
          </div>
          <div>
            <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '0.9rem' }}>Price (₹)</label>
            <input
              type="number"
              step="0.01"
              required
              className="glass"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', color: 'white', border: '1px solid var(--glass-border)' }}
              value={formData.price}
              onChange={e => setFormData({ ...formData, price: e.target.value })}
              placeholder="0.00"
            />
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '0.9rem' }}>Category</label>
          <input
            type="text"
            required
            disabled={!!user.adminCategory}
            className="glass"
            style={{ width: '100%', padding: '12px', borderRadius: '12px', color: !!user.adminCategory ? 'var(--text-muted)' : 'white', border: '1px solid var(--glass-border)', opacity: !!user.adminCategory ? 0.7 : 1 }}
            value={user.adminCategory || formData.category}
            onChange={e => setFormData({ ...formData, category: e.target.value })}
            placeholder="e.g. Main Course, Appetizers, Drinks"
          />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '0.9rem' }}>Item Image</label>

          {(formData.image || formData.imageUrl) && (
            <div style={{ marginBottom: '16px', position: 'relative', width: '200px', height: '150px' }}>
              <img
                src={formData.image ? URL.createObjectURL(formData.image) : formData.imageUrl}
                alt="Preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px', border: '1px solid var(--glass-border)' }}
              />
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            className="glass"
            style={{ width: '100%', padding: '12px', borderRadius: '12px', color: 'white', border: '1px solid var(--glass-border)' }}
            onChange={e => setFormData({ ...formData, image: e.target.files[0] })}
          />
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
            {isEdit ? 'Select a new image to replace the current one.' : 'Upload a high-quality photo of the dish.'}
          </p>
        </div>

        <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <input
            type="checkbox"
            id="isAvailable"
            checked={formData.isAvailable}
            onChange={e => setFormData({ ...formData, isAvailable: e.target.checked })}
            style={{ width: '20px', height: '20px', cursor: 'pointer' }}
          />
          <label htmlFor="isAvailable" style={{ color: 'var(--text-primary)', fontWeight: 600, cursor: 'pointer' }}>
            Available for Order
          </label>
        </div>

        <div style={{ marginBottom: '32px' }}>
          <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '0.9rem' }}>Description</label>
          <textarea
            className="glass"
            style={{ width: '100%', padding: '12px', borderRadius: '12px', color: 'white', border: '1px solid var(--glass-border)', minHeight: '120px', resize: 'vertical' }}
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the flavors, ingredients, and presentation..."
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
          <input
            type="checkbox"
            id="isAvailable"
            checked={formData.isAvailable}
            onChange={e => setFormData({ ...formData, isAvailable: e.target.checked })}
          />
          <label htmlFor="isAvailable" style={{ color: 'var(--text-primary)', cursor: 'pointer' }}>Item is currently available</label>
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={saving}
          style={{ width: '100%', padding: '16px' }}
        >
          {saving ? 'Saving Changes...' : (isEdit ? 'Update Menu Item' : 'Create Menu Item')}
        </button>
      </form>
    </div>
  );
}
