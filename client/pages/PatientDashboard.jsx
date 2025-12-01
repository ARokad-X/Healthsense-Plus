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
  Calendar,
  FileText,
  BarChart3,
  User,
  LogOut,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  TrendingUp,
  Target,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { formatDateInIndiaTime } from "@/lib/timezone";
import TimezoneInfo from "@/components/TimezoneInfo";

export default function PatientDashboard() {
  const [dashboardData, setDashboardData] = useState({
    stats: {},
    recentActivity: [],
    healthMetrics: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const { user, logout, getToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchDashboardData();
      // Set up polling for real-time updates every 30 seconds
      const interval = setInterval(fetchDashboardData, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const token = getToken();
      const response = await fetch("/api/users/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
      } else {
        toast.error("Failed to load dashboard data");
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  const addHealthMetric = async (type, value, unit) => {
    try {
      const token = getToken();
      const response = await fetch("/api/users/health-metrics", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type, value, unit }),
      });

      if (response.ok) {
        toast.success("Health metric added successfully!");
        fetchDashboardData(); // Refresh data
      } else {
        toast.error("Failed to add health metric");
      }
    } catch (error) {
      console.error("Error adding health metric:", error);
      toast.error("Network error");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <Badge
            variant="outline"
            className="text-yellow-600 border-yellow-300"
          >
            Pending
          </Badge>
        );
      case "confirmed":
        return <Badge className="bg-green-500">Confirmed</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      case "completed":
        return <Badge className="bg-blue-500">Completed</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const formatMetricValue = (metric) => {
    if (metric.type === "bloodPressure" && typeof metric.value === "object") {
      return `${metric.value.systolic}/${metric.value.diastolic}`;
    }
    return `${metric.value} ${metric.unit || ""}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-50 to-white flex items-center justify-center">
        <div className="text-center">
          <Heart className="h-8 w-8 text-primary animate-pulse mx-auto mb-4" />
          <p>Loading your dashboard...</p>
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
              <TimezoneInfo />
              <span className="text-gray-700">Welcome, {user?.firstName}</span>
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
            Welcome back, {user?.firstName}!
          </h2>
          <p className="text-gray-600">
            Here's your health overview and recent activity.
          </p>
        </div>

        {/* Health Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="border-blue-200">
            <CardContent className="p-6 text-center">
              <div className="bg-blue-100 rounded-full p-3 w-fit mx-auto mb-4">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-blue-600">
                {dashboardData.stats.totalAppointments || 0}
              </h3>
              <p className="text-sm text-gray-600">Total Appointments</p>
            </CardContent>
          </Card>

          <Card className="border-green-200">
            <CardContent className="p-6 text-center">
              <div className="bg-green-100 rounded-full p-3 w-fit mx-auto mb-4">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-green-600">
                {dashboardData.stats.upcomingAppointments || 0}
              </h3>
              <p className="text-sm text-gray-600">Upcoming Appointments</p>
            </CardContent>
          </Card>

          <Card className="border-purple-200">
            <CardContent className="p-6 text-center">
              <div className="bg-purple-100 rounded-full p-3 w-fit mx-auto mb-4">
                <FileText className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-purple-600">
                {dashboardData.stats.medicalRecords || 0}
              </h3>
              <p className="text-sm text-gray-600">Medical Records</p>
            </CardContent>
          </Card>

          <Card className="border-teal-200">
            <CardContent className="p-6 text-center">
              <div className="bg-teal-100 rounded-full p-3 w-fit mx-auto mb-4">
                <CheckCircle className="h-6 w-6 text-teal-600" />
              </div>
              <h3 className="text-2xl font-bold text-teal-600">
                {dashboardData.stats.completedAppointments || 0}
              </h3>
              <p className="text-sm text-gray-600">Completed Visits</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card
            className="border-blue-200 hover:shadow-lg transition-all cursor-pointer"
            onClick={() => navigate("/book-appointment")}
          >
            <CardContent className="p-6 text-center">
              <div className="bg-blue-100 rounded-full p-3 w-fit mx-auto mb-4">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Book Appointment</h3>
              <p className="text-sm text-gray-600 mb-4">
                Schedule with available doctors
              </p>
              <Button
                size="sm"
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/book-appointment");
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Book Now
              </Button>
            </CardContent>
          </Card>

          <Card
            className="border-green-200 hover:shadow-lg transition-all cursor-pointer"
            onClick={() => navigate("/medical-records")}
          >
            <CardContent className="p-6 text-center">
              <div className="bg-green-100 rounded-full p-3 w-fit mx-auto mb-4">
                <FileText className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">Medical Records</h3>
              <p className="text-sm text-gray-600 mb-4">
                View and upload documents
              </p>
              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/medical-records");
                }}
              >
                View Records
              </Button>
            </CardContent>
          </Card>

          <Card
            className="border-purple-200 hover:shadow-lg transition-all cursor-pointer"
            onClick={() => navigate("/health-analytics")}
          >
            <CardContent className="p-6 text-center">
              <div className="bg-purple-100 rounded-full p-3 w-fit mx-auto mb-4">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">Health Analytics</h3>
              <p className="text-sm text-gray-600 mb-4">
                Track your health trends
              </p>
              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/health-analytics");
                }}
              >
                View Analytics
              </Button>
            </CardContent>
          </Card>

          <Card className="border-teal-200 hover:shadow-lg transition-all cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="bg-teal-100 rounded-full p-3 w-fit mx-auto mb-4">
                <Plus className="h-6 w-6 text-teal-600" />
              </div>
              <h3 className="font-semibold mb-2">Quick Health Log</h3>
              <p className="text-sm text-gray-600 mb-4">Record vital signs</p>
              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  // Demo: Add a sample health metric
                  addHealthMetric("weight", 75.5, "kg");
                }}
              >
                Log Weight
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Appointments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Recent Appointments
                <Button size="sm" onClick={() => navigate("/book-appointment")}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Appointment
                </Button>
              </CardTitle>
              <CardDescription>
                Your latest appointment activity
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardData.recentActivity.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No appointments yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Book your first appointment to get started
                  </p>
                  <Button onClick={() => navigate("/book-appointment")}>
                    <Plus className="h-4 w-4 mr-2" />
                    Book Appointment
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {dashboardData.recentActivity
                    .slice(0, 3)
                    .map((appointment) => (
                      <div
                        key={appointment._id}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="bg-blue-100 rounded-full p-2">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-semibold">
                              Dr. {appointment.doctor?.firstName}{" "}
                              {appointment.doctor?.lastName}
                            </h4>
                            <p className="text-sm text-gray-600">
                              {appointment.doctor?.specialization}
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Clock className="h-3 w-3 text-gray-400" />
                              <span className="text-xs text-gray-500">
                                {formatDateInIndiaTime(appointment.date)} at{" "}
                                {appointment.time} IST
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusBadge(appointment.status)}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Health Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Recent Health Metrics
              </CardTitle>
              <CardDescription>
                Your latest recorded vital signs
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardData.healthMetrics.length === 0 ? (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No health metrics yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Start logging your vital signs
                  </p>
                  <Button onClick={() => addHealthMetric("weight", 75.0, "kg")}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Metric
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {dashboardData.healthMetrics
                    .slice(0, 5)
                    .map((metric, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="bg-primary/10 rounded-full p-2">
                            <Activity className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-medium capitalize">
                              {metric.type.replace(/([A-Z])/g, " $1")}
                            </h4>
                            <p className="text-sm text-gray-500">
                              {new Date(metric.recordedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            {formatMetricValue(metric)}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
