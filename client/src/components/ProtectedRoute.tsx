import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredUserType?: "client" | "professional";
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredUserType,
}) => {
  const { currentUser, userData, loading } = useAuth();

  // Debug logs
  console.log("ProtectedRoute - loading:", loading);
  console.log("ProtectedRoute - currentUser:", currentUser);
  console.log("ProtectedRoute - userData:", userData);
  console.log("ProtectedRoute - requiredUserType:", requiredUserType);

  if (loading) {
    console.log("ProtectedRoute - Showing loading state");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    console.log("ProtectedRoute - No currentUser, redirecting to login");
    return <Navigate to="/login" replace />;
  }

  if (requiredUserType && userData?.userType !== requiredUserType) {
    console.log("ProtectedRoute - User type mismatch, redirecting");
    // Redirecionar para a página correta baseada no tipo de usuário
    const redirectPath =
      userData?.userType === "professional" ? "/dashboard" : "/client";
    return <Navigate to={redirectPath} replace />;
  }

  console.log("ProtectedRoute - Showing protected content");
  return <>{children}</>;
};
