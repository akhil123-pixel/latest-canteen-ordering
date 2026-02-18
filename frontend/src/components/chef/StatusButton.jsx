import React from 'react';

export default function StatusButton({ status, onClick }) {
  return <button onClick={onClick}>{status}</button>;
}
