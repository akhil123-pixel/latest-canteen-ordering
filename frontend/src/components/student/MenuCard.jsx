import React from 'react';

export default function MenuCard({ item }) {
  return <div>{item?.name || 'Menu item'}</div>;
}
