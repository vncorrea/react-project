import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Formulario from './Formulario';
import ViewData from './ViewData';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Formulario />} />
        <Route path="/cadastros" element={<ViewData />} />
      </Routes>
    </Router>
  );
}

export default App;