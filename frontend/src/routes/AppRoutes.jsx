import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Menu from '../pages/student/Menu';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Menu />} />
      </Routes>
    </BrowserRouter>
  );
}
