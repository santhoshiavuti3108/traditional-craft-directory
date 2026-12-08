import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import DirectoryPage from './pages/DirectoryPage';
import ArtisanProfilePage from './pages/ArtisanProfilePage';
import CraftsPage from './pages/CraftsPage';
import RegisterArtisanPage from './pages/RegisterArtisanPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AboutPage from './pages/AboutPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="artisans" element={<DirectoryPage />} />
          <Route path="artisans/:id" element={<ArtisanProfilePage />} />
          <Route path="crafts" element={<CraftsPage />} />
          <Route path="register-artisan" element={<RegisterArtisanPage />} />
          <Route path="admin" element={<AdminDashboardPage />} />
          <Route path="about" element={<AboutPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
