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
  Clock,
  User,
  ArrowLeft,
  LogOut,
  CheckCircle,
  XCircle,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { formatDateInIndiaTime } from "@/lib/timezone";

export default function DoctorSchedule() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState("week"); // 'day', 'week', 'month'
  const { user, logout, getToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchScheduleData();
    }
  }, [user, selectedDate]);

  const fetchScheduleData = async () => {
    try {
      const token = getToken();
      const startDate = new Date(selectedDate);
      const endDate = new Date(selectedDate);

      // Adjust date range based on view mode
      if (viewMode === "week") {
        startDate.setDate(startDate.getDate() - startDate.getDay());
        endDate.setDate(startDate.getDate() + 6);
      } else if (viewMode === "month") {
        startDate.setDate(1);
        endDate.setMonth(endDate.getMonth() + 1);
        endDate.setDate(0);
      }

      const response = await fetch(
        `/api/appointments/doctor?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        setAppointments(data.appointments || []);
      } else {
        toast.error("Failed to load schedule data");
      }
    } catch (error) {
      console.error("Error fetching schedule:", error);
      toast.error("Failed to load schedule data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAppointmentAction = async (appointmentId, action) => {
    try {
      const token = getToken();
      const response = await fetch(
        `/api/appointments/${appointmentId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.ok) {
        toast.success(`Appointment ${action}ed successfully`);
        fetchScheduleData();
      } else {
        toast.error(`Failed to ${action} appointment`);
      }
    } catch (error) {
      console.error("Error updating appointment:", error);
      toast.error("Network error. Please try again.");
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

  const navigateDate = (direction) => {
    const newDate = new Date(selectedDate);
    if (viewMode === "day") {
      newDate.setDate(newDate.getDate() + direction);
    } else if (viewMode === "week") {
      newDate.setDate(newDate.getDate() + direction * 7);
    } else if (viewMode === "month") {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setSelectedDate(newDate);
  };

  const getDateRangeText = () => {
    if (viewMode === "day") {
      return formatDateInIndiaTime(selectedDate);
    } else if (viewMode === "week") {
      const startOfWeek = new Date(selectedDate);
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 6);
      return `${formatDateInIndiaTime(startOfWeek)} - ${formatDateInIndiaTime(endOfWeek)}`;
    } else {
      return selectedDate.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      });
    }
  };

  const filterAppointmentsByDate = (date) => {
    return appointments.filter((appointment) => {
      const appointmentDate = new Date(appointment.date);
      return appointmentDate.toDateString() === date.toDateString();
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-50 to-white flex items-center justify-center">
        <div className="text-center">
          <Calendar className="h-8 w-8 text-primary animate-pulse mx-auto mb-4" />
          <p>Loading your schedule...</p>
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
              <span className="text-gray-700">
                Dr. {user?.firstName} {user?.lastName}
              </span>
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
        {/* Back Button */}
        <div className="mb-6">
          <Button
            onClick={() => navigate("/doctor-dashboard")}
            variant="outline"
            className="inline-flex items-center"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        <div className="max-w-7xl mx-auto">
          {/* Header Controls */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                My Schedule
              </h2>
              <p className="text-gray-600">
                Manage your appointments and availability
              </p>
            </div>

            <div className="flex items-center space-x-4">
              {/* View Mode Toggles */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                {["day", "week", "month"].map((mode) => (
                  <Button
                    key={mode}
                    variant={viewMode === mode ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode(mode)}
                    className="capitalize"
                  >
                    {mode}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Date Navigation */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateDate(-1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <div className="text-center">
                  <h3 className="text-lg font-semibold">
                    {getDateRangeText()}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {appointments.length} appointment
                    {appointments.length !== 1 ? "s" : ""}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateDate(1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
          </Card>

          {/* Appointments List */}
          {viewMode === "day" ? (
            <Card>
              <CardHeader>
                <CardTitle>
                  {formatDateInIndiaTime(selectedDate)} Appointments
                </CardTitle>
              </CardHeader>
              <CardContent>
                {filterAppointmentsByDate(selectedDate).length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No appointments today
                    </h3>
                    <p className="text-gray-600">
                      Your schedule is clear for this day
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filterAppointmentsByDate(selectedDate).map(
                      (appointment) => (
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
                                {appointment.patient?.firstName}{" "}
                                {appointment.patient?.lastName}
                              </h4>
                              <p className="text-sm text-gray-600">
                                {appointment.reason || "General Consultation"}
                              </p>
                              <div className="flex items-center space-x-2 mt-1">
                                <Clock className="h-3 w-3 text-gray-400" />
                                <span className="text-xs text-gray-500">
                                  {appointment.time} IST
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {getStatusBadge(appointment.status)}
                            {appointment.status === "pending" && (
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    handleAppointmentAction(
                                      appointment._id,
                                      "confirm",
                                    )
                                  }
                                  className="bg-green-500 hover:bg-green-600"
                                >
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Accept
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() =>
                                    handleAppointmentAction(
                                      appointment._id,
                                      "cancel",
                                    )
                                  }
                                >
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Decline
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>All Appointments</CardTitle>
                <CardDescription>
                  Your appointments for the selected {viewMode}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {appointments.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No appointments
                    </h3>
                    <p className="text-gray-600">
                      Your schedule is clear for this period
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {appointments.map((appointment) => (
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
                              {appointment.patient?.firstName}{" "}
                              {appointment.patient?.lastName}
                            </h4>
                            <p className="text-sm text-gray-600">
                              {appointment.reason || "General Consultation"}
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
                          {appointment.status === "pending" && (
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleAppointmentAction(
                                    appointment._id,
                                    "confirm",
                                  )
                                }
                                className="bg-green-500 hover:bg-green-600"
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Accept
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  handleAppointmentAction(
                                    appointment._id,
                                    "cancel",
                                  )
                                }
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Decline
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
