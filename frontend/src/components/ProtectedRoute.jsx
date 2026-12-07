import { Navigate } from 'react-router-dom';
import { getToken } from '../auth.js';

// Wrap a page with this to allow only logged-in users.
// Anyone else is sent to the Login page.
function ProtectedRoute({ children }) {
  if (!getToken()) {
    return <Navigate to="/login" />;
  }
  return children;
}

export default ProtectedRoute;