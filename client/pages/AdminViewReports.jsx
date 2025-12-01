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
  Eye,
  Calendar,
  Users,
  Stethoscope,
  ArrowLeft,
  FileText,
  TrendingUp,
  Search,
  Filter,
  Download,
  ExternalLink,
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
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function AdminViewReports() {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const { user, getToken } = useAuth();
  const navigate = useNavigate();

  const reportTypes = [
    { value: "user_activity", label: "User Activity", icon: Users },
    { value: "appointments", label: "Appointments", icon: Calendar },
    {
      value: "doctor_performance",
      label: "Doctor Performance",
      icon: Stethoscope,
    },
    { value: "system_health", label: "System Health", icon: Shield },
    { value: "revenue", label: "Revenue", icon: TrendingUp },
    {
      value: "patient_demographics",
      label: "Patient Demographics",
      icon: BarChart3,
    },
  ];

  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#8884D8",
    "#82CA9D",
  ];

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    filterReports();
  }, [reports, searchTerm, filterType, filterStatus]);

  const fetchReports = async () => {
    try {
      const token = getToken();
      const response = await fetch("/api/admin/reports/view", {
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

  const filterReports = () => {
    let filtered = reports;

    if (searchTerm) {
      filtered = filtered.filter(
        (report) =>
          report.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.type?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (filterType !== "all") {
      filtered = filtered.filter((report) => report.type === filterType);
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter((report) => report.status === filterStatus);
    }

    setFilteredReports(filtered);
  };

  const viewReportDetails = async (report) => {
    setSelectedReport(report);
    setIsLoadingData(true);

    try {
      const token = getToken();
      const response = await fetch(`/api/admin/reports/${report._id}/data`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setReportData(data);
      } else {
        toast.error("Failed to load report data");
      }
    } catch (error) {
      console.error("Error fetching report data:", error);
      toast.error("Failed to load report data");
    } finally {
      setIsLoadingData(false);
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

  const getReportTypeInfo = (type) => {
    return (
      reportTypes.find((t) => t.value === type) || {
        label: type,
        icon: FileText,
      }
    );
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

  const renderChart = (data, type) => {
    if (!data || !data.chartData) return null;

    switch (type) {
      case "line":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#8884d8"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        );
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        );
      case "pie":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data.chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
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
        {!selectedReport ? (
          <>
            {/* Page Header */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                View Reports
              </h2>
              <p className="text-gray-600">
                Browse and analyze generated system reports with detailed
                insights.
              </p>
            </div>

            {/* Filters and Search */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search reports..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {reportTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button variant="outline" onClick={fetchReports}>
                    <Filter className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Reports Grid */}
            <div className="grid gap-4">
              {filteredReports.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No reports found
                    </h3>
                    <p className="text-gray-600">
                      Try adjusting your search or filter criteria.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                filteredReports.map((report) => {
                  const typeInfo = getReportTypeInfo(report.type);
                  const IconComponent = typeInfo.icon;

                  return (
                    <Card
                      key={report._id}
                      className="hover:shadow-md transition-shadow"
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="bg-blue-100 rounded-full p-3">
                              <IconComponent className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900 mb-1">
                                {report.name || typeInfo.label}
                              </h3>
                              <div className="flex items-center space-x-4">
                                <Badge
                                  className={getStatusBadgeColor(report.status)}
                                >
                                  {report.status}
                                </Badge>
                                <span className="text-sm text-gray-600">
                                  Generated: {formatDate(report.createdAt)}
                                </span>
                                {report.dateRange && (
                                  <span className="text-xs text-gray-500">
                                    Period: {report.dateRange}
                                  </span>
                                )}
                              </div>
                              {report.description && (
                                <p className="text-sm text-gray-600 mt-1">
                                  {report.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            {report.status === "completed" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => viewReportDetails(report)}
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  View
                                </Button>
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
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </>
        ) : (
          /* Report Detail View */
          <div>
            <div className="mb-6">
              <Button
                variant="ghost"
                onClick={() => setSelectedReport(null)}
                className="mb-4"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Reports
              </Button>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                {selectedReport.name ||
                  getReportTypeInfo(selectedReport.type).label}
              </h2>
              <div className="flex items-center space-x-4 text-gray-600">
                <Badge className={getStatusBadgeColor(selectedReport.status)}>
                  {selectedReport.status}
                </Badge>
                <span>Generated: {formatDate(selectedReport.createdAt)}</span>
                {selectedReport.dateRange && (
                  <span>Period: {selectedReport.dateRange}</span>
                )}
              </div>
            </div>

            {isLoadingData ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Shield className="h-8 w-8 text-primary animate-pulse mx-auto mb-4" />
                  <p>Loading report data...</p>
                </CardContent>
              </Card>
            ) : reportData ? (
              <div className="space-y-6">
                {/* Summary Stats */}
                {reportData.summary && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {Object.entries(reportData.summary).map(([key, value]) => (
                      <Card key={key}>
                        <CardContent className="p-6 text-center">
                          <h3 className="text-2xl font-bold text-primary">
                            {value}
                          </h3>
                          <p className="text-sm text-gray-600 capitalize">
                            {key.replace("_", " ")}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Charts */}
                {reportData.charts &&
                  reportData.charts.map((chart, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle>{chart.title}</CardTitle>
                        {chart.description && (
                          <CardDescription>{chart.description}</CardDescription>
                        )}
                      </CardHeader>
                      <CardContent>
                        {renderChart(chart, chart.type)}
                      </CardContent>
                    </Card>
                  ))}

                {/* Data Table */}
                {reportData.tableData && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Detailed Data</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-gray-300">
                          <thead>
                            <tr className="bg-gray-50">
                              {Object.keys(reportData.tableData[0] || {}).map(
                                (header) => (
                                  <th
                                    key={header}
                                    className="border border-gray-300 px-4 py-2 text-left"
                                  >
                                    {header.replace("_", " ").toUpperCase()}
                                  </th>
                                ),
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {reportData.tableData.map((row, index) => (
                              <tr
                                key={index}
                                className={
                                  index % 2 === 0 ? "bg-white" : "bg-gray-50"
                                }
                              >
                                {Object.values(row).map((cell, cellIndex) => (
                                  <td
                                    key={cellIndex}
                                    className="border border-gray-300 px-4 py-2"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No data available
                  </h3>
                  <p className="text-gray-600">Unable to load report data.</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
