import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  Shield,
  Users,
  Calendar,
  FileText,
  LogOut,
  CheckCircle,
  XCircle,
  User,
  Stethoscope,
  BarChart3,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import DoctorDetailsModal from "./DoctorDetailsModal";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalPatients: 0,
    pendingDoctors: 0,
    totalAppointments: 0,
  });
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [doctorDetailsModal, setDoctorDetailsModal] = useState({
    open: false,
    doctorId: null,
  });
  const { user, logout, getToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchAdminData();
      // Set up polling for real-time updates every 30 seconds
      const interval = setInterval(fetchAdminData, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchAdminData = async () => {
    try {
      const token = getToken();
      const response = await fetch("/api/admin/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats || stats);
        setPendingDoctors(data.pendingDoctors || []);
      } else {
        toast.error("Failed to load admin data");
      }
    } catch (error) {
      console.error("Error fetching admin data:", error);
      toast.error("Failed to load admin data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDoctorApproval = async (doctorId, action) => {
    try {
      const token = getToken();
      const response = await fetch(`/api/admin/doctors/${doctorId}/${action}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        toast.success(`Doctor ${action}ed successfully`);
        fetchAdminData();
      } else {
        toast.error(`Failed to ${action} doctor`);
      }
    } catch (error) {
      console.error("Error updating doctor status:", error);
      toast.error("Network error. Please try again.");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-50 to-white flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-8 w-8 text-primary animate-pulse mx-auto mb-4" />
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-medical-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-primary rounded-xl p-2">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                HealthSense<span className="text-primary">Plus</span>
              </h1>
            </Link>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Admin: {user?.firstName}</span>
              <Button
                onClick={handleLogout}
                variant="ghost"
                className="text-gray-700 hover:text-primary"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h2>
          <p className="text-gray-600">
            Manage users, approve doctors, and oversee system operations.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-5 gap-6 mb-8">
          <Card className="border-blue-200">
            <CardContent className="p-6 text-center">
              <div className="bg-blue-100 rounded-full p-3 w-fit mx-auto mb-4">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-blue-600">
                {stats.totalUsers}
              </h3>
              <p className="text-sm text-gray-600">Total Users</p>
            </CardContent>
          </Card>

          <Card className="border-green-200">
            <CardContent className="p-6 text-center">
              <div className="bg-green-100 rounded-full p-3 w-fit mx-auto mb-4">
                <Stethoscope className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-green-600">
                {stats.totalDoctors}
              </h3>
              <p className="text-sm text-gray-600">Doctors</p>
            </CardContent>
          </Card>

          <Card className="border-purple-200">
            <CardContent className="p-6 text-center">
              <div className="bg-purple-100 rounded-full p-3 w-fit mx-auto mb-4">
                <User className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-purple-600">
                {stats.totalPatients}
              </h3>
              <p className="text-sm text-gray-600">Patients</p>
            </CardContent>
          </Card>

          <Card className="border-yellow-200">
            <CardContent className="p-6 text-center">
              <div className="bg-yellow-100 rounded-full p-3 w-fit mx-auto mb-4">
                <Shield className="h-6 w-6 text-yellow-600" />
              </div>
              <h3 className="text-2xl font-bold text-yellow-600">
                {stats.pendingDoctors}
              </h3>
              <p className="text-sm text-gray-600">Pending Approvals</p>
            </CardContent>
          </Card>

          <Card className="border-teal-200">
            <CardContent className="p-6 text-center">
              <div className="bg-teal-100 rounded-full p-3 w-fit mx-auto mb-4">
                <Calendar className="h-6 w-6 text-teal-600" />
              </div>
              <h3 className="text-2xl font-bold text-teal-600">
                {stats.totalAppointments}
              </h3>
              <p className="text-sm text-gray-600">Appointments</p>
            </CardContent>
          </Card>
        </div>

        {/* Pending Doctor Approvals */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Pending Doctor Approvals
            </CardTitle>
            <CardDescription>
              Review and approve doctor registration requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {pendingDoctors.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No pending approvals
                </h3>
                <p className="text-gray-600">
                  All doctor registrations have been processed
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingDoctors.map((doctor) => (
                  <div
                    key={doctor._id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-green-100 rounded-full p-2">
                        <Stethoscope className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold">
                          Dr. {doctor.firstName} {doctor.lastName}
                        </h4>
                        <p className="text-sm text-gray-600">{doctor.email}</p>
                        <div className="mt-1">
                          <Badge className="bg-blue-100 text-blue-800 mr-2">
                            {doctor.specialization}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            License: {doctor.licenseNumber}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          handleDoctorApproval(doctor._id, "approve")
                        }
                        className="bg-green-500 hover:bg-green-600"
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          handleDoctorApproval(doctor._id, "reject")
                        }
                      >
                        <XCircle className="h-3 w-3 mr-1" />
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setDoctorDetailsModal({
                            open: true,
                            doctorId: doctor._id,
                          })
                        }
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border-blue-200 hover:shadow-lg transition-all cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="bg-blue-100 rounded-full p-3 w-fit mx-auto mb-4">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Manage Users</h3>
              <p className="text-sm text-gray-600 mb-4">
                View and manage all system users
              </p>
              <Button
                size="sm"
                className="w-full"
                onClick={() => navigate("/admin-manage-users")}
              >
                View Users
              </Button>
            </CardContent>
          </Card>

          <Card className="border-green-200 hover:shadow-lg transition-all cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="bg-green-100 rounded-full p-3 w-fit mx-auto mb-4">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">System Reports</h3>
              <p className="text-sm text-gray-600 mb-4">
                Generate system usage reports
              </p>
              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={() => navigate("/admin-system-reports")}
              >
                View Reports
              </Button>
            </CardContent>
          </Card>

          <Card className="border-purple-200 hover:shadow-lg transition-all cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="bg-purple-100 rounded-full p-3 w-fit mx-auto mb-4">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">View Reports</h3>
              <p className="text-sm text-gray-600 mb-4">
                View and analyze generated reports
              </p>
              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={() => navigate("/admin-view-reports")}
              >
                View Reports
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Doctor Details Modal */}
      <DoctorDetailsModal
        isOpen={doctorDetailsModal.open}
        onClose={() => setDoctorDetailsModal({ open: false, doctorId: null })}
        doctorId={doctorDetailsModal.doctorId}
        onApproval={(action) => {
          fetchAdminData();
          toast.success(`Doctor ${action}ed successfully`);
        }}
      />
    </div>
  );
}
