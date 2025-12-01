import React, { useState, useEffect } from "react";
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
  User,
  Mail,
  Phone,
  MapPin,
  Stethoscope,
  GraduationCap,
  FileText,
  Calendar,
  Award,
  Star,
  Clock,
  X,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function DoctorDetailsModal({
  isOpen,
  onClose,
  doctorId,
  onApproval,
}) {
  const [doctor, setDoctor] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { getToken } = useAuth();

  useEffect(() => {
    if (isOpen && doctorId) {
      fetchDoctorDetails();
    }
  }, [isOpen, doctorId]);

  const fetchDoctorDetails = async () => {
    setIsLoading(true);
    try {
      const token = getToken();
      const response = await fetch(`/api/admin/doctors/${doctorId}/details`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDoctor(data.doctor);
      } else {
        toast.error("Failed to load doctor details");
        onClose();
      }
    } catch (error) {
      console.error("Error fetching doctor details:", error);
      toast.error("Failed to load doctor details");
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproval = async (action) => {
    setIsProcessing(true);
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
        onApproval(action);
        onClose();
      } else {
        const data = await response.json();
        toast.error(data.error || `Failed to ${action} doctor`);
      }
    } catch (error) {
      console.error("Error updating doctor status:", error);
      toast.error("Network error. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not provided";
    return new Date(dateString).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Stethoscope className="h-5 w-5 mr-2" />
            Doctor Application Details
          </DialogTitle>
          <DialogDescription>
            Review complete doctor registration information and credentials
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <Stethoscope className="h-8 w-8 text-primary animate-pulse mx-auto mb-4" />
              <p>Loading doctor details...</p>
            </div>
          </div>
        ) : doctor ? (
          <div className="space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name
                    </label>
                    <p className="text-gray-900">
                      Dr. {doctor.firstName} {doctor.lastName}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 text-gray-400 mr-2" />
                      <p className="text-gray-900">{doctor.email}</p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 text-gray-400 mr-2" />
                      <p className="text-gray-900">
                        {doctor.phone || "Not provided"}
                      </p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date of Birth
                    </label>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                      <p className="text-gray-900">
                        {formatDate(doctor.dateOfBirth)}
                      </p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Gender
                    </label>
                    <p className="text-gray-900 capitalize">
                      {doctor.gender || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Registration Date
                    </label>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 text-gray-400 mr-2" />
                      <p className="text-gray-900">
                        {formatDate(doctor.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
                {doctor.address && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address
                    </label>
                    <div className="flex items-start">
                      <MapPin className="h-4 w-4 text-gray-400 mr-2 mt-1" />
                      <p className="text-gray-900">{doctor.address}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Professional Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Stethoscope className="h-5 w-5 mr-2" />
                  Professional Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Specialization
                    </label>
                    <Badge className="bg-blue-100 text-blue-800">
                      {doctor.specialization}
                    </Badge>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      License Number
                    </label>
                    <div className="flex items-center">
                      <Award className="h-4 w-4 text-gray-400 mr-2" />
                      <p className="text-gray-900 font-mono">
                        {doctor.licenseNumber}
                      </p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Years of Experience
                    </label>
                    <p className="text-gray-900">
                      {doctor.experience || "Not provided"} years
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Current Status
                    </label>
                    <Badge className={getStatusColor(doctor.status)}>
                      {doctor.status || "pending"}
                    </Badge>
                  </div>
                </div>

                {doctor.qualifications && doctor.qualifications.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Qualifications
                    </label>
                    <div className="space-y-2">
                      {doctor.qualifications.map((qualification, index) => (
                        <div
                          key={index}
                          className="flex items-center p-2 bg-gray-50 rounded"
                        >
                          <GraduationCap className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-gray-900">{qualification}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {doctor.workingHours && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Working Hours
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {Object.entries(doctor.workingHours).map(
                        ([day, hours]) => (
                          <div
                            key={day}
                            className="flex justify-between p-2 bg-gray-50 rounded"
                          >
                            <span className="capitalize font-medium">
                              {day}:
                            </span>
                            <span className="text-gray-600">
                              {hours.isWorking
                                ? `${hours.start} - ${hours.end}`
                                : "Off"}
                            </span>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}

                {doctor.consultationFee && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Consultation Fee
                    </label>
                    <p className="text-gray-900">₹{doctor.consultationFee}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Additional Information */}
            {(doctor.bio || doctor.languages || doctor.awards) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Additional Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {doctor.bio && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Biography
                      </label>
                      <p className="text-gray-900 text-sm leading-relaxed">
                        {doctor.bio}
                      </p>
                    </div>
                  )}

                  {doctor.languages && doctor.languages.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Languages
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {doctor.languages.map((language, index) => (
                          <Badge key={index} variant="outline">
                            {language}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {doctor.awards && doctor.awards.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Awards & Recognition
                      </label>
                      <div className="space-y-2">
                        {doctor.awards.map((award, index) => (
                          <div
                            key={index}
                            className="flex items-center p-2 bg-yellow-50 rounded"
                          >
                            <Star className="h-4 w-4 text-yellow-500 mr-2" />
                            <span className="text-gray-900">{award}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Verification Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  Verification Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="text-sm">Email Verified</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="text-sm">License Provided</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {doctor.status === "pending" ? (
                      <XCircle className="h-5 w-5 text-red-500" />
                    ) : (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                    <span className="text-sm">Admin Approval</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="text-center py-8">
            <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Unable to load details
            </h3>
            <p className="text-gray-600">
              Doctor information could not be retrieved.
            </p>
          </div>
        )}

        <DialogFooter className="space-x-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {doctor && doctor.status === "pending" && (
            <>
              <Button
                variant="destructive"
                onClick={() => handleApproval("reject")}
                disabled={isProcessing}
              >
                <XCircle className="h-4 w-4 mr-1" />
                Reject
              </Button>
              <Button
                onClick={() => handleApproval("approve")}
                disabled={isProcessing}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Approve
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
