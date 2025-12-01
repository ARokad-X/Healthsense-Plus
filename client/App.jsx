import React from "react";
import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import {
  AuthProvider,
  AuthErrorBoundary,
  useAuth,
} from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import PlaceholderPage from "./pages/PlaceholderPage";
import NotFound from "./pages/NotFound";
import BookAppointment from "./pages/BookAppointment";
import MedicalRecords from "./pages/MedicalRecords";
import HealthAnalytics from "./pages/HealthAnalytics";
import DoctorSchedule from "./pages/DoctorSchedule";
import DoctorPatientManagement from "./pages/DoctorPatientManagement";
import DoctorApprovalMessage from "./components/DoctorApprovalMessage";
import AdminManageUsers from "./pages/AdminManageUsers";
import AdminSystemReports from "./pages/AdminSystemReports";
import AdminViewReports from "./pages/AdminViewReports";

const queryClient = new QueryClient();

// Component to handle authenticated user redirects
const AuthenticatedRedirect = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    switch (user.role) {
      case "patient":
        return <Navigate to="/patient-dashboard" replace />;
      case "doctor":
        return <Navigate to="/doctor-dashboard" replace />;
      case "admin":
        return <Navigate to="/admin-dashboard" replace />;
      default:
        return <Index />;
    }
  }

  return <Index />;
};

// Main App Routes Component
const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<AuthenticatedRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/doctor-approval-pending"
        element={<DoctorApprovalMessage />}
      />

      {/* Protected Dashboard Routes */}
      <Route
        path="/patient-dashboard"
        element={
          <ProtectedRoute requiredRole="patient">
            <PatientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor-dashboard"
        element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Protected Feature Routes */}
      <Route
        path="/book-appointment"
        element={
          <ProtectedRoute requiredRole="patient">
            <BookAppointment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/medical-records"
        element={
          <ProtectedRoute>
            <MedicalRecords />
          </ProtectedRoute>
        }
      />
      <Route
        path="/health-analytics"
        element={
          <ProtectedRoute requiredRole="patient">
            <HealthAnalytics />
          </ProtectedRoute>
        }
      />

      {/* Doctor-specific Routes */}
      <Route
        path="/doctor-schedule"
        element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorSchedule />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor-patients"
        element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorPatientManagement />
          </ProtectedRoute>
        }
      />

      {/* Admin-specific Routes */}
      <Route
        path="/admin-manage-users"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminManageUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-system-reports"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminSystemReports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-view-reports"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminViewReports />
          </ProtectedRoute>
        }
      />

      {/* Public Placeholder Routes */}
      <Route
        path="/demo"
        element={
          <PlaceholderPage
            title="Demo"
            description="Interactive demo of HealthSensePlus features"
          />
        }
      />
      <Route
        path="/contact"
        element={
          <PlaceholderPage
            title="Contact Us"
            description="Get in touch with our support team"
          />
        }
      />
      <Route
        path="/help"
        element={
          <PlaceholderPage
            title="Help Center"
            description="Find answers and get support"
          />
        }
      />
      <Route
        path="/privacy"
        element={
          <PlaceholderPage
            title="Privacy Policy"
            description="Your privacy and data protection information"
          />
        }
      />
      <Route
        path="/terms"
        element={
          <PlaceholderPage
            title="Terms of Service"
            description="Terms and conditions for using HealthSensePlus"
          />
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PlaceholderPage
            title="Reset Password"
            description="Recover your account access"
          />
        }
      />

      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <AuthErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </AuthErrorBoundary>
);

createRoot(document.getElementById("root")).render(<App />);
