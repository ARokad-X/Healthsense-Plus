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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  Calendar,
  Clock,
  User,
  Stethoscope,
  ArrowLeft,
  LogOut,
  CheckCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { formatDateForInput, getCurrentIndiaTime } from "@/lib/timezone";

export default function BookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentData, setAppointmentData] = useState({
    doctorId: "",
    date: "",
    time: "",
    reason: "",
    type: "consultation",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, logout, getToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setIsLoading(true);
      const token = getToken();
      const response = await fetch("/api/doctors", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDoctors(data.doctors || []);
      }
    } catch (error) {
      console.error("Error fetching doctors:", error);
      toast.error("Failed to load doctors");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDoctorSelect = (doctorId) => {
    const doctor = doctors.find((d) => d._id === doctorId);
    setSelectedDoctor(doctor);
    setAppointmentData((prev) => ({ ...prev, doctorId }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !appointmentData.doctorId ||
      !appointmentData.date ||
      !appointmentData.time ||
      !appointmentData.reason
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      const token = getToken();
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(appointmentData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Appointment booked successfully!");
        navigate("/patient-dashboard");
      } else {
        toast.error(data.message || "Failed to book appointment");
      }
    } catch (error) {
      console.error("Error booking appointment:", error);
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Generate time slots
  const timeSlots = [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
  ];

  // Get minimum date (today in India timezone)
  const today = formatDateForInput(getCurrentIndiaTime());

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
        {/* Back Button */}
        <div className="mb-6">
          <Button
            onClick={() => navigate("/patient-dashboard")}
            variant="outline"
            className="inline-flex items-center"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Book an Appointment
            </h2>
            <p className="text-gray-600">
              Schedule a consultation with our healthcare professionals
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Doctor Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Stethoscope className="h-5 w-5 mr-2" />
                  Select a Doctor
                </CardTitle>
                <CardDescription>
                  Choose from our available healthcare professionals
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">
                    <Heart className="h-8 w-8 text-primary animate-pulse mx-auto mb-4" />
                    <p>Loading doctors...</p>
                  </div>
                ) : doctors.length === 0 ? (
                  <div className="text-center py-8">
                    <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No doctors available
                    </h3>
                    <p className="text-gray-600">Please check back later</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {doctors.map((doctor) => (
                      <div
                        key={doctor._id}
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          selectedDoctor?._id === doctor._id
                            ? "border-primary bg-primary/5"
                            : "border-gray-200 hover:border-primary/50"
                        }`}
                        onClick={() => handleDoctorSelect(doctor._id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="bg-green-100 rounded-full p-2">
                              <Stethoscope className="h-4 w-4 text-green-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold">
                                Dr. {doctor.firstName} {doctor.lastName}
                              </h4>
                              <p className="text-sm text-gray-600">
                                {doctor.specialization}
                              </p>
                            </div>
                          </div>
                          {selectedDoctor?._id === doctor._id && (
                            <CheckCircle className="h-5 w-5 text-primary" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Appointment Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Appointment Details
                </CardTitle>
                <CardDescription>
                  Fill in the appointment information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Selected Doctor Display */}
                  {selectedDoctor && (
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <h4 className="font-semibold text-green-800">
                        Selected Doctor
                      </h4>
                      <p className="text-green-700">
                        Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
                      </p>
                      <Badge className="bg-green-100 text-green-800 mt-1">
                        {selectedDoctor.specialization}
                      </Badge>
                    </div>
                  )}

                  {/* Date Selection */}
                  <div className="space-y-2">
                    <Label htmlFor="date">Preferred Date</Label>
                    <Input
                      id="date"
                      type="date"
                      min={today}
                      value={appointmentData.date}
                      onChange={(e) =>
                        setAppointmentData((prev) => ({
                          ...prev,
                          date: e.target.value,
                        }))
                      }
                      required
                      className="border-medical-200 focus:border-primary focus:ring-primary"
                    />
                    <p className="text-xs text-gray-500">
                      🕐 All times are in Indian Standard Time (IST)
                    </p>
                  </div>

                  {/* Time Selection */}
                  <div className="space-y-2">
                    <Label>Preferred Time</Label>
                    <Select
                      value={appointmentData.time}
                      onValueChange={(value) =>
                        setAppointmentData((prev) => ({ ...prev, time: value }))
                      }
                    >
                      <SelectTrigger className="border-medical-200 focus:border-primary focus:ring-primary">
                        <SelectValue placeholder="Select time slot" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeSlots.map((time) => (
                          <SelectItem key={time} value={time}>
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 mr-2" />
                              {time}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Appointment Type */}
                  <div className="space-y-2">
                    <Label>Appointment Type</Label>
                    <Select
                      value={appointmentData.type}
                      onValueChange={(value) =>
                        setAppointmentData((prev) => ({ ...prev, type: value }))
                      }
                    >
                      <SelectTrigger className="border-medical-200 focus:border-primary focus:ring-primary">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="consultation">
                          General Consultation
                        </SelectItem>
                        <SelectItem value="follow-up">
                          Follow-up Visit
                        </SelectItem>
                        <SelectItem value="check-up">
                          Regular Check-up
                        </SelectItem>
                        <SelectItem value="emergency">Emergency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Reason */}
                  <div className="space-y-2">
                    <Label htmlFor="reason">Reason for Visit</Label>
                    <Textarea
                      id="reason"
                      placeholder="Please describe your symptoms or reason for the appointment..."
                      value={appointmentData.reason}
                      onChange={(e) =>
                        setAppointmentData((prev) => ({
                          ...prev,
                          reason: e.target.value,
                        }))
                      }
                      required
                      className="border-medical-200 focus:border-primary focus:ring-primary min-h-[100px]"
                    />
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90"
                    disabled={isSubmitting || !selectedDoctor}
                  >
                    {isSubmitting
                      ? "Booking Appointment..."
                      : "Book Appointment"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
