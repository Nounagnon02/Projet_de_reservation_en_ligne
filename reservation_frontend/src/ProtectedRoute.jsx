import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { authData } = useAuth();
    const location = useLocation();

    if (!authData?.user) {
        return <Navigate to="/dashboard-admin" state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(authData.user.role)) {
        // Rediriger vers une page "non autorisé" ou la page par défaut selon le rôle
        const defaultRoute = 
            authData.user.role === 'client' 
            ? '/dashboard-client' 
            :authData.user.role === 'promoteur' 
            ? '/dashboard-promoteur'
            : authData.user.role === 'gerant' 
                ? '/dashboard-gerant' 
            : authData.user.role === 'comptable' 
                ? '/dashboard-comptable' 
            :authData.user.role === 'secretaire'
                ? '/dashboard-secretaire'
            :'/'; 

        return <Navigate to={defaultRoute} replace />;
    }

    return children;
};

export default ProtectedRoute;