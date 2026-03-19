import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { useNavigate } from 'react-router-dom';

export default function MenuManage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await api.get('/menu');
      const allItems = response.data.data.items;
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      if (user && user.adminCategory) {
        setItems(allItems.filter(item => item.category && item.category.toLowerCase() === user.adminCategory.toLowerCase()));
      } else {
        setItems(allItems);
      }
    } catch (err) {
      setError('Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id) => {
    if (window.confirm('Are you sure you want to remove this item?')) {
      try {
        // Assuming there's a delete endpoint or using PUT to disable
        // The backend menu.routes.js has post and put, but let's see admin routes
        await api.delete(`/admin/menu/${id}`);
        setItems(items.filter(item => (item._id || item.id) !== id));
      } catch (err) {
        alert('Failed to delete item');
      }
    }
  };

  if (loading) return <div style={{ color: 'var(--text-secondary)', padding: '40px' }}>Loading manager...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h1 className="display-font" style={{ fontSize: '2.5rem', marginBottom: '8px' }}>
            {JSON.parse(localStorage.getItem('user') || '{}').adminCategory ? `admin_${JSON.parse(localStorage.getItem('user') || '{}').adminCategory.toLowerCase()} ` : 'Menu '} <span style={{ color: 'var(--accent-primary)' }}>Manager</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Add, edit, or remove items from the digital menu.
          </p>
        </div>
        <button
          className="btn-primary"
          style={{ width: 'auto', padding: '12px 24px' }}
          onClick={() => navigate('/admin/menu/add')}
        >
          + Add New Item
        </button>
      </div>

      <div className="glass" style={{ borderRadius: '24px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <th style={{ padding: '20px 24px' }}>Item</th>
              <th style={{ padding: '20px 24px' }}>Category</th>
              <th style={{ padding: '20px 24px' }}>Price</th>
              <th style={{ padding: '20px 24px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item._id || item.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                <td style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <img src={item.imageUrl || item.image || '/placeholder-food.jpg'} alt={item.name} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                    <span style={{ fontWeight: 600 }}>{item.name}</span>
                  </div>
                </td>
                <td style={{ padding: '20px 24px', color: 'var(--text-secondary)' }}>{item.category}</td>
                <td style={{ padding: '20px 24px', fontWeight: 600, color: 'var(--accent-secondary)' }}>₹{item.price}</td>
                <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => navigate(`/admin/menu/edit/${item._id || item.id}`)}
                      style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: 600 }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteItem(item._id || item.id)}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 600 }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
