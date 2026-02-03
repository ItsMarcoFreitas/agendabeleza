import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import RegisterProfessionalPage from "./pages/RegisterProfessionalPage";
import DashboardPage from "./pages/DashboardPage";
import ClientDashboardPage from "./pages/ClientDashboardPage";
import BookingPage from "./pages/BookingPage";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/register-professional"
            element={<RegisterProfessionalPage />}
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requiredUserType="professional">
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client"
            element={
              <ProtectedRoute requiredUserType="client">
                <ClientDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking/:professionalId"
            element={
              <ProtectedRoute requiredUserType="client">
                <BookingPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
