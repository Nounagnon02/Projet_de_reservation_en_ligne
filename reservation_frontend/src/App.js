import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';      
import { Inscription } from './Authentifications_Files/sing_up';
import { Connexion } from './Authentifications_Files/login';
import { PaymentSuccess } from './payment/PaymentSuccess';
import ProtectedRoute from './ProtectedRoute';
import AuthProvider from './AuthContext';
import Homepage from './Dashboard_HomePages/home';
import HotelDashboard from './Dashboard_HomePages/Admin';

function App() {
    return (
        <Router>
            <AuthProvider>
                <Routes>
                    <Route path="/connexion" element={<Connexion />} />
                    <Route path="/inscription" element={<Inscription />} />
                    <Route path="/" element={<Homepage />} />
                    <Route path="/payment/success" element={<PaymentSuccess />} />
                                      
                    <Route path="/dashboard-promoteur" element={
                       <ProtectedRoute allowedRoles={['promoteur', 'admin']}>
                            <HotelDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard-comptable" element={
                        <ProtectedRoute allowedRoles={['comptable']}>
                            <Connexion />
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard-client" element={
                        <ProtectedRoute allowedRoles={['client']}>
                            <Homepage />
                        </ProtectedRoute>
                    } />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;