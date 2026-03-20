import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function EmptyState({ title, subtitle, actionText, onAction, icon }) {
  const navigate = useNavigate();
  
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-card shadow-sm border border-gray-100 max-w-lg mx-auto my-12">
      <div className="text-6xl mb-6 opacity-80">{icon || '🍽️'}</div>
      <h3 className="text-2xl font-bold text-textPrimary mb-2">{title}</h3>
      <p className="text-textSecondary mb-8 text-lg">{subtitle}</p>
      {actionText && (
        <button 
          onClick={onAction || (() => navigate('/'))}
          className="btn-primary"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
