import React from 'react';

export default function AvailabilityToggle({ available, onToggle }) {
  return <button onClick={onToggle}>{available ? 'Available' : 'Unavailable'}</button>;
}
