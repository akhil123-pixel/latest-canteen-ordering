import React from 'react';

export default function OrderCard({ order }) {
  return <div>Order #{order?.orderNumber || '—'}</div>;
}
