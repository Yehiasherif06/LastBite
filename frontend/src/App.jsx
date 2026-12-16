import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Register from './pages/Register.jsx';
import Login from './pages/Login.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';
import TodayReservations from './pages/TodayReservations.jsx';
import MyShop from './pages/MyShop.jsx';
import Shops from './pages/Shops.jsx';
import DealDetails from './pages/DealDetails.jsx';
import MyReservations from './pages/MyReservations.jsx';

function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          {/* Each member adds the routes for their pages here */}
          <Route path="/shops" element={<Shops />} />
          <Route
            path="/my-shop"
            element={
              <ProtectedRoute>
                <MyShop />
              </ProtectedRoute>
            }
          />
          <Route path="/deals/:id" element={<DealDetails />} />
          <Route
            path="/reservations/mine"
            element={
              <ProtectedRoute>
                <MyReservations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reservations/today"
            element={
              <ProtectedRoute>
                <TodayReservations />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default App;