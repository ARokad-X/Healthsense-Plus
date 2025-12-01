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
  Shield,
  BarChart3,
  Download,
  Calendar,
  Users,
  Stethoscope,
  ArrowLeft,
  FileText,
  TrendingUp,
  Clock,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AdminSystemReports() {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState("");
  const [selectedDateRange, setSelectedDateRange] = useState("last_30_days");
  const { user, getToken } = useAuth();
  const navigate = useNavigate();

  const reportTypes = [
    {
      value: "user_activity",
      label: "User Activity Report",
      description: "Track user logins and system usage",
    },
    {
      value: "appointments",
      label: "Appointments Report",
      description: "Detailed appointment statistics and trends",
    },
    {
      value: "doctor_performance",
      label: "Doctor Performance Report",
      description: "Doctor productivity and patient satisfaction",
    },
    {
      value: "system_health",
      label: "System Health Report",
      description: "Server performance and error rates",
    },
    {
      value: "revenue",
      label: "Revenue Report",
      description: "Financial overview and payment statistics",
    },
    {
      value: "patient_demographics",
      label: "Patient Demographics",
      description: "Patient distribution and health trends",
    },
  ];

  const dateRanges = [
    { value: "last_7_days", label: "Last 7 Days" },
    { value: "last_30_days", label: "Last 30 Days" },
    { value: "last_90_days", label: "Last 90 Days" },
    { value: "last_year", label: "Last Year" },
    { value: "custom", label: "Custom Range" },
  ];

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const token = getToken();
      const response = await fetch("/api/admin/reports", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setReports(data.reports || []);
      } else {
        toast.error("Failed to load reports");
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
      toast.error("Failed to load reports");
    } finally {
      setIsLoading(false);
    }
  };

  const generateReport = async () => {
    if (!selectedReportType) {
      toast.error("Please select a report type");
      return;
    }

    setIsGenerating(true);
    try {
      const token = getToken();
      const response = await fetch("/api/admin/reports/generate", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: selectedReportType,
          dateRange: selectedDateRange,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success("Report generated successfully");
        fetchReports();
        setSelectedReportType("");
      } else {
        toast.error("Failed to generate report");
      }
    } catch (error) {
      console.error("Error generating report:", error);
      toast.error("Network error. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadReport = async (reportId, filename) => {
    try {
      const token = getToken();
      const response = await fetch(`/api/admin/reports/${reportId}/download`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success("Report downloaded successfully");
      } else {
        toast.error("Failed to download report");
      }
    } catch (error) {
      console.error("Error downloading report:", error);
      toast.error("Network error. Please try again.");
    }
  };

  const getReportTypeIcon = (type) => {
    switch (type) {
      case "user_activity":
        return Users;
      case "appointments":
        return Calendar;
      case "doctor_performance":
        return Stethoscope;
      case "system_health":
        return Shield;
      case "revenue":
        return TrendingUp;
      case "patient_demographics":
        return BarChart3;
      default:
        return FileText;
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-50 to-white flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-8 w-8 text-primary animate-pulse mx-auto mb-4" />
          <p>Loading reports...</p>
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
            <Button
              onClick={() => navigate("/admin-dashboard")}
              variant="ghost"
              className="text-gray-700 hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            System Reports
          </h2>
          <p className="text-gray-600">
            Generate and manage system reports for analysis and compliance.
          </p>
        </div>

        {/* Generate New Report */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Generate New Report
            </CardTitle>
            <CardDescription>
              Create detailed reports for system analysis and insights
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Report Type
                </label>
                <Select
                  value={selectedReportType}
                  onValueChange={setSelectedReportType}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select report type" />
                  </SelectTrigger>
                  <SelectContent>
                    {reportTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Range
                </label>
                <Select
                  value={selectedDateRange}
                  onValueChange={setSelectedDateRange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select date range" />
                  </SelectTrigger>
                  <SelectContent>
                    {dateRanges.map((range) => (
                      <SelectItem key={range.value} value={range.value}>
                        {range.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  onClick={generateReport}
                  disabled={isGenerating || !selectedReportType}
                  className="w-full"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4 mr-2" />
                      Generate Report
                    </>
                  )}
                </Button>
              </div>
            </div>

            {selectedReportType && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-1">
                  {
                    reportTypes.find((t) => t.value === selectedReportType)
                      ?.label
                  }
                </h4>
                <p className="text-sm text-blue-700">
                  {
                    reportTypes.find((t) => t.value === selectedReportType)
                      ?.description
                  }
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Reports */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Recent Reports
            </CardTitle>
            <CardDescription>
              View and download previously generated reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            {reports.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No reports generated yet
                </h3>
                <p className="text-gray-600">
                  Start by generating your first system report above.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map((report) => {
                  const IconComponent = getReportTypeIcon(report.type);
                  return (
                    <div
                      key={report._id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="bg-blue-100 rounded-full p-2">
                          <IconComponent className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {reportTypes.find((t) => t.value === report.type)
                              ?.label || report.type}
                          </h4>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className="text-sm text-gray-600">
                              Generated: {formatDate(report.createdAt)}
                            </span>
                            <Badge
                              className={getStatusBadgeColor(report.status)}
                            >
                              {report.status}
                            </Badge>
                            {report.dateRange && (
                              <span className="text-xs text-gray-500">
                                Period: {report.dateRange}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        {report.status === "completed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              downloadReport(
                                report._id,
                                `${report.type}_${report.createdAt}.pdf`,
                              )
                            }
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </Button>
                        )}
                        {report.status === "processing" && (
                          <div className="flex items-center text-sm text-yellow-600">
                            <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                            Processing...
                          </div>
                        )}
                        {report.status === "failed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedReportType(report.type);
                              setSelectedDateRange(report.dateRange);
                            }}
                          >
                            <RefreshCw className="h-4 w-4 mr-1" />
                            Retry
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
