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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  FileText,
  Upload,
  Download,
  Eye,
  Plus,
  ArrowLeft,
  LogOut,
  Calendar,
  User,
  Filter,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function MedicalRecords() {
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [uploadData, setUploadData] = useState({
    title: "",
    description: "",
    type: "other",
    file: null,
  });
  const [isUploading, setIsUploading] = useState(false);
  const { user, logout, getToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMedicalRecords();
  }, []);

  const fetchMedicalRecords = async () => {
    try {
      const token = getToken();
      const response = await fetch("/api/medical-records", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setRecords(data.records || []);
      }
    } catch (error) {
      console.error("Error fetching medical records:", error);
      toast.error("Failed to load medical records");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!uploadData.title || !uploadData.type) {
      toast.error("Please fill in required fields");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("title", uploadData.title);
      formData.append("description", uploadData.description);
      formData.append("type", uploadData.type);
      if (uploadData.file) {
        formData.append("file", uploadData.file);
      }

      const token = getToken();
      const response = await fetch("/api/medical-records", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        toast.success("Medical record uploaded successfully!");
        setShowUploadForm(false);
        setUploadData({
          title: "",
          description: "",
          type: "other",
          file: null,
        });
        fetchMedicalRecords();
      } else {
        const data = await response.json();
        toast.error(data.message || "Failed to upload record");
      }
    } catch (error) {
      console.error("Error uploading record:", error);
      toast.error("Network error. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "consultation":
        return "🩺";
      case "lab-result":
        return "🧪";
      case "prescription":
        return "💊";
      case "imaging":
        return "📷";
      case "vaccination":
        return "💉";
      case "surgery":
        return "🏥";
      default:
        return "📄";
    }
  };

  const getTypeBadgeColor = (type) => {
    switch (type) {
      case "consultation":
        return "bg-blue-100 text-blue-800";
      case "lab-result":
        return "bg-green-100 text-green-800";
      case "prescription":
        return "bg-purple-100 text-purple-800";
      case "imaging":
        return "bg-orange-100 text-orange-800";
      case "vaccination":
        return "bg-teal-100 text-teal-800";
      case "surgery":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Filter records
  const filteredRecords = records.filter((record) => {
    const matchesType = filterType === "all" || record.type === filterType;
    const matchesSearch =
      record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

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
            onClick={() => navigate(`/${user?.role}-dashboard`)}
            variant="outline"
            className="inline-flex items-center"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Medical Records
              </h2>
              <p className="text-gray-600">
                Manage and view your health documents
              </p>
            </div>
            {user?.role === "patient" && (
              <Button
                onClick={() => setShowUploadForm(true)}
                className="bg-primary hover:bg-primary/90"
              >
                <Plus className="h-4 w-4 mr-2" />
                Upload Record
              </Button>
            )}
          </div>

          {/* Upload Form Modal */}
          {showUploadForm && (
            <Card className="mb-8 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center">
                    <Upload className="h-5 w-5 mr-2" />
                    Upload Medical Record
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowUploadForm(false)}
                  >
                    ✕
                  </Button>
                </CardTitle>
                <CardDescription>
                  Add a new medical document to your records
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpload} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        placeholder="e.g., Blood Test Results"
                        value={uploadData.title}
                        onChange={(e) =>
                          setUploadData((prev) => ({
                            ...prev,
                            title: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Type *</Label>
                      <Select
                        value={uploadData.type}
                        onValueChange={(value) =>
                          setUploadData((prev) => ({ ...prev, type: value }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="consultation">
                            Consultation
                          </SelectItem>
                          <SelectItem value="lab-result">Lab Result</SelectItem>
                          <SelectItem value="prescription">
                            Prescription
                          </SelectItem>
                          <SelectItem value="imaging">Imaging/X-Ray</SelectItem>
                          <SelectItem value="vaccination">
                            Vaccination
                          </SelectItem>
                          <SelectItem value="surgery">Surgery</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Additional notes or description..."
                      value={uploadData.description}
                      onChange={(e) =>
                        setUploadData((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="file">File (optional)</Label>
                    <Input
                      id="file"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={(e) =>
                        setUploadData((prev) => ({
                          ...prev,
                          file: e.target.files[0],
                        }))
                      }
                    />
                    <p className="text-xs text-gray-500">
                      Supported formats: PDF, JPG, PNG, DOC, DOCX (Max 10MB)
                    </p>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      type="submit"
                      disabled={isUploading}
                      className="bg-primary hover:bg-primary/90"
                    >
                      {isUploading ? "Uploading..." : "Upload Record"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowUploadForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search records..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border-medical-200"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="consultation">Consultation</SelectItem>
                <SelectItem value="lab-result">Lab Results</SelectItem>
                <SelectItem value="prescription">Prescriptions</SelectItem>
                <SelectItem value="imaging">Imaging</SelectItem>
                <SelectItem value="vaccination">Vaccinations</SelectItem>
                <SelectItem value="surgery">Surgery</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Records List */}
          {isLoading ? (
            <div className="text-center py-12">
              <Heart className="h-8 w-8 text-primary animate-pulse mx-auto mb-4" />
              <p>Loading medical records...</p>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No records found
              </h3>
              <p className="text-gray-600 mb-4">
                {records.length === 0
                  ? "You don't have any medical records yet"
                  : "No records match your current filters"}
              </p>
              {user?.role === "patient" && records.length === 0 && (
                <Button
                  onClick={() => setShowUploadForm(true)}
                  className="bg-primary hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Upload Your First Record
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredRecords.map((record) => (
                <Card
                  key={record._id}
                  className="hover:shadow-lg transition-all"
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl">
                          {getTypeIcon(record.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="font-semibold text-lg">
                              {record.title}
                            </h3>
                            <Badge className={getTypeBadgeColor(record.type)}>
                              {record.type.replace("-", " ")}
                            </Badge>
                          </div>
                          {record.description && (
                            <p className="text-gray-600 mb-2">
                              {record.description}
                            </p>
                          )}
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <div className="flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {new Date(record.date).toLocaleDateString()}
                            </div>
                            {record.doctor && (
                              <div className="flex items-center">
                                <User className="h-3 w-3 mr-1" />
                                Dr. {record.doctor.firstName}{" "}
                                {record.doctor.lastName}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        {record.attachments &&
                          record.attachments.length > 0 && (
                            <Button size="sm" variant="outline">
                              <Download className="h-3 w-3 mr-1" />
                              Download
                            </Button>
                          )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
