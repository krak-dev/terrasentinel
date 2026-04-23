import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Hub from './screens/Hub';
import Forensics from './screens/Forensics';
import Vitals from './screens/Vitals';
import Tactical from './screens/Tactical';
import Home from './screens/Home';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/hub" element={<Layout><Hub /></Layout>} />
        <Route path="/forensics" element={<Layout><Forensics /></Layout>} />
        <Route path="/vitals" element={<Layout><Vitals /></Layout>} />
        <Route path="/tactical" element={<Layout><Tactical /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}
