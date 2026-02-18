import React from 'react';

export default function CartItem({ item }) {
  return <div>{item?.name || 'Cart item'}</div>;
}
