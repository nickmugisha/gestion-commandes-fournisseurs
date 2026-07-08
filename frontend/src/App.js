import React, { useEffect, useState } from 'react';
import SplashScreen from './components/SplashScreen';
import ProtectedRoute from './components/ProtectedRoute';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import Dashboard from './components/Dashboard';
import Commandes from './components/Commandes';
import Stock from './components/Stock';
import Fournisseurs from './components/Fournisseurs';
import Alertes from './components/Alertes';
import Utilisateurs from './components/Utilisateurs';
import Rapports from './components/Rapports';
import Parametres from './components/Parametres';
import RL_Dashboard from './components/RL_Dashboard';
import RL_Commandes from './components/RL_Commandes';
import RL_Stock from './components/RL_Stock';
import RL_Fournisseurs from './components/RL_Fournisseurs';
import RL_Delais from './components/RL_Delais';
import RL_Alertes from './components/RL_Alertes';
import RL_Parametres from './components/RL_Parametres';


function App() {

  const [showSplash, setShowSplash] = useState(true);

useEffect(() => {
  const timer = setTimeout(() => {
  setShowSplash(false);
}, 3000);
  return () => clearTimeout(timer);
}, []);

if (showSplash) {
  return <SplashScreen />;
}
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><Dashboard /></ProtectedRoute>} />
        <Route path="/alertes" element={<ProtectedRoute allowedRoles={['admin']}><Alertes /></ProtectedRoute>} />
        <Route path="/utilisateurs" element={<ProtectedRoute allowedRoles={['admin']}><Utilisateurs /></ProtectedRoute>} />
        <Route path="/rapports" element={<ProtectedRoute allowedRoles={['admin']}><Rapports /></ProtectedRoute>} />
        <Route path="/commandes" element={<ProtectedRoute allowedRoles={['admin']}><Commandes /></ProtectedRoute>} />
        <Route path="/stock" element={<ProtectedRoute allowedRoles={['admin']}><Stock /></ProtectedRoute>} />
        <Route path="/fournisseurs" element={<ProtectedRoute allowedRoles={['admin']}><Fournisseurs /></ProtectedRoute>} />
        <Route path="/parametres" element={<ProtectedRoute allowedRoles={['admin']}><Parametres /></ProtectedRoute>} />
        <Route path="/rl/dashboard" element={<ProtectedRoute allowedRoles={['responsable_logistique']}><RL_Dashboard /></ProtectedRoute>} />
        <Route path="/rl/commandes" element={<ProtectedRoute allowedRoles={['responsable_logistique']}><RL_Commandes /></ProtectedRoute>} />
        <Route path="/rl/stock" element={<ProtectedRoute allowedRoles={['responsable_logistique']}><RL_Stock /></ProtectedRoute>} />
        <Route path="/rl/fournisseurs" element={<ProtectedRoute allowedRoles={['responsable_logistique']}><RL_Fournisseurs /></ProtectedRoute>} />
        <Route path="/rl/delais" element={<ProtectedRoute allowedRoles={['responsable_logistique']}><RL_Delais /></ProtectedRoute>} />
        <Route path="/rl/alertes" element={<ProtectedRoute allowedRoles={['responsable_logistique']}><RL_Alertes /></ProtectedRoute>} />
        <Route path="/rl/parametres" element={<ProtectedRoute allowedRoles={['responsable_logistique']}><RL_Parametres /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
