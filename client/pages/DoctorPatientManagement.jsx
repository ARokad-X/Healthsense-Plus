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
import { Input } from "@/components/ui/input";
import {
  Heart,
  Users,
  User,
  Search,
  ArrowLeft,
  LogOut,
  Phone,
  Mail,
  Calendar,
  FileText,
  Activity,
  Filter,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { formatDateInIndiaTime } from "@/lib/timezone";

export default function DoctorPatientManagement() {
  const [patients, setPatients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const { user, logout, getToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchPatients();
    }
  }, [user]);

  const fetchPatients = async () => {
    try {
      const token = getToken();
      const response = await fetch("/api/doctors/patients", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPatients(data.patients || []);
      } else {
        toast.error("Failed to load patients data");
      }
    } catch (error) {
      console.error("Error fetching patients:", error);
      toast.error("Failed to load patients data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const filteredPatients = patients.filter(
    (patient) =>
      patient.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const getPatientStats = (patient) => {
    return {
      totalAppointments: patient.appointments?.length || 0,
      completedAppointments:
        patient.appointments?.filter((apt) => apt.status === "completed")
          .length || 0,
      lastVisit:
        patient.appointments
          ?.filter((apt) => apt.status === "completed")
          .sort((a, b) => new Date(b.date) - new Date(a.date))[0]?.date || null,
      healthMetrics: patient.healthMetrics?.length || 0,
    };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-50 to-white flex items-center justify-center">
        <div className="text-center">
          <Users className="h-8 w-8 text-primary animate-pulse mx-auto mb-4" />
          <p>Loading patients...</p>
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
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Patient Management
              </h2>
              <p className="text-gray-600">
                Manage your patients and their health records
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search patients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
          </div>

          {/* Patients Overview */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card className="border-blue-200">
              <CardContent className="p-6 text-center">
                <div className="bg-blue-100 rounded-full p-3 w-fit mx-auto mb-4">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-blue-600">
                  {patients.length}
                </h3>
                <p className="text-sm text-gray-600">Total Patients</p>
              </CardContent>
            </Card>

            <Card className="border-green-200">
              <CardContent className="p-6 text-center">
                <div className="bg-green-100 rounded-full p-3 w-fit mx-auto mb-4">
                  <Calendar className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-green-600">
                  {patients.reduce(
                    (total, patient) =>
                      total +
                      (patient.appointments?.filter(
                        (apt) => apt.status === "completed",
                      ).length || 0),
                    0,
                  )}
                </h3>
                <p className="text-sm text-gray-600">Total Consultations</p>
              </CardContent>
            </Card>

            <Card className="border-purple-200">
              <CardContent className="p-6 text-center">
                <div className="bg-purple-100 rounded-full p-3 w-fit mx-auto mb-4">
                  <Activity className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold text-purple-600">
                  {
                    patients.filter((patient) => {
                      const lastVisit = patient.appointments
                        ?.filter((apt) => apt.status === "completed")
                        .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
                      if (!lastVisit) return false;
                      const daysSinceLastVisit =
                        (new Date() - new Date(lastVisit.date)) /
                        (1000 * 60 * 60 * 24);
                      return daysSinceLastVisit <= 30;
                    }).length
                  }
                </h3>
                <p className="text-sm text-gray-600">Active This Month</p>
              </CardContent>
            </Card>

            <Card className="border-teal-200">
              <CardContent className="p-6 text-center">
                <div className="bg-teal-100 rounded-full p-3 w-fit mx-auto mb-4">
                  <FileText className="h-6 w-6 text-teal-600" />
                </div>
                <h3 className="text-2xl font-bold text-teal-600">
                  {patients.reduce(
                    (total, patient) =>
                      total + (patient.healthMetrics?.length || 0),
                    0,
                  )}
                </h3>
                <p className="text-sm text-gray-600">Health Records</p>
              </CardContent>
            </Card>
          </div>

          {/* Patients List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>All Patients ({filteredPatients.length})</span>
                <Badge variant="outline">
                  {user?.specialization || "General Medicine"}
                </Badge>
              </CardTitle>
              <CardDescription>
                Patients who have appointments with you
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredPatients.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {searchTerm ? "No patients found" : "No patients yet"}
                  </h3>
                  <p className="text-gray-600">
                    {searchTerm
                      ? "Try adjusting your search terms"
                      : "Patients will appear here when they book appointments with you"}
                  </p>
                </div>
              ) : (
                <div className="grid gap-6">
                  {filteredPatients.map((patient) => {
                    const stats = getPatientStats(patient);
                    return (
                      <Card
                        key={patient._id}
                        className="hover:shadow-md transition-shadow"
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-4">
                              <div className="bg-blue-100 rounded-full p-3">
                                <User className="h-6 w-6 text-blue-600" />
                              </div>
                              <div className="flex-1">
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {patient.firstName} {patient.lastName}
                                </h3>
                                <div className="mt-2 space-y-1">
                                  <div className="flex items-center text-sm text-gray-600">
                                    <Mail className="h-4 w-4 mr-2" />
                                    {patient.email}
                                  </div>
                                  {patient.phone && (
                                    <div className="flex items-center text-sm text-gray-600">
                                      <Phone className="h-4 w-4 mr-2" />
                                      {patient.phone}
                                    </div>
                                  )}
                                  {patient.age && (
                                    <div className="flex items-center text-sm text-gray-600">
                                      <User className="h-4 w-4 mr-2" />
                                      Age: {patient.age} • Gender:{" "}
                                      {patient.gender || "Not specified"}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="text-right">
                              <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="text-center">
                                  <p className="text-2xl font-bold text-blue-600">
                                    {stats.totalAppointments}
                                  </p>
                                  <p className="text-xs text-gray-600">
                                    Appointments
                                  </p>
                                </div>
                                <div className="text-center">
                                  <p className="text-2xl font-bold text-green-600">
                                    {stats.completedAppointments}
                                  </p>
                                  <p className="text-xs text-gray-600">
                                    Completed
                                  </p>
                                </div>
                              </div>

                              {stats.lastVisit && (
                                <p className="text-sm text-gray-500 mb-3">
                                  Last visit:{" "}
                                  {formatDateInIndiaTime(stats.lastVisit)}
                                </p>
                              )}

                              <div className="space-y-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="w-full"
                                  onClick={() =>
                                    navigate(
                                      `/medical-records?patient=${patient._id}`,
                                    )
                                  }
                                >
                                  <FileText className="h-4 w-4 mr-2" />
                                  View Records
                                </Button>
                                <Button
                                  size="sm"
                                  className="w-full"
                                  onClick={() => setSelectedPatient(patient)}
                                >
                                  <Activity className="h-4 w-4 mr-2" />
                                  View Details
                                </Button>
                              </div>
                            </div>
                          </div>

                          {/* Health Conditions */}
                          {patient.chronicConditions &&
                            patient.chronicConditions.length > 0 && (
                              <div className="mt-4 pt-4 border-t">
                                <h4 className="text-sm font-medium text-gray-900 mb-2">
                                  Chronic Conditions:
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {patient.chronicConditions.map(
                                    (condition, index) => (
                                      <Badge
                                        key={index}
                                        variant="outline"
                                        className="text-xs"
                                      >
                                        {condition}
                                      </Badge>
                                    ),
                                  )}
                                </div>
                              </div>
                            )}

                          {/* Allergies */}
                          {patient.allergies &&
                            patient.allergies.length > 0 && (
                              <div className="mt-2">
                                <h4 className="text-sm font-medium text-gray-900 mb-2">
                                  Allergies:
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {patient.allergies.map((allergy, index) => (
                                    <Badge
                                      key={index}
                                      variant="outline"
                                      className="text-xs bg-red-50 text-red-700 border-red-200"
                                    >
                                      {allergy}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
