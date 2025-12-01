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
  BarChart3,
  Activity,
  TrendingUp,
  Calendar,
  ArrowLeft,
  LogOut,
  Plus,
  Target,
  Clock,
  Award,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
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
import { toast } from "sonner";
import { formatDateInIndiaTime } from "@/lib/timezone";

export default function HealthAnalytics() {
  const [healthData, setHealthData] = useState({
    bloodPressure: [],
    weight: [],
    heartRate: [],
    appointments: [],
    summary: {},
  });
  const [selectedMetric, setSelectedMetric] = useState("bloodPressure");
  const [timeRange, setTimeRange] = useState("3months");
  const [isLoading, setIsLoading] = useState(true);
  const { user, logout, getToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchHealthData();
    } else {
      navigate("/login");
    }
  }, [timeRange, user, navigate]);

  const fetchHealthData = async () => {
    try {
      const token = getToken();

      // Fetch analytics data from API
      const response = await fetch(
        `/api/users/analytics?timeRange=${timeRange}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch analytics data");
      }

      const data = await response.json();

      // Transform the API data to match our component structure
      const transformedData = {
        bloodPressure:
          data.healthMetrics?.bloodPressure?.map((item) => ({
            date: new Date(item.date).toISOString().split("T")[0],
            systolic: item.value?.systolic || item.value,
            diastolic: item.value?.diastolic || 80,
          })) || [],
        weight:
          data.healthMetrics?.weight?.map((item) => ({
            date: new Date(item.date).toISOString().split("T")[0],
            value: item.value,
          })) || [],
        heartRate:
          data.healthMetrics?.heartRate?.map((item) => ({
            date: new Date(item.date).toISOString().split("T")[0],
            value: item.value,
          })) || [],
        appointments: data.appointmentTrends || [],
        summary: {
          totalAppointments: data.summary?.totalAppointments || 0,
          completedAppointments: data.summary?.completedAppointments || 0,
          averageHeartRate: data.summary?.averageHeartRate || 0,
          weightChange: data.summary?.weightChange || 0,
          lastCheckup: data.summary?.lastCheckup || null,
        },
      };

      setHealthData(transformedData);
    } catch (error) {
      console.error("Error fetching health data:", error);
      toast.error("Failed to load health analytics");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getMetricData = () => {
    switch (selectedMetric) {
      case "bloodPressure":
        return healthData.bloodPressure.map((item) => ({
          ...item,
          value: item.systolic,
          label: `${item.systolic}/${item.diastolic}`,
        }));
      case "weight":
        return healthData.weight;
      case "heartRate":
        return healthData.heartRate;
      default:
        return [];
    }
  };

  const getMetricInfo = () => {
    switch (selectedMetric) {
      case "bloodPressure":
        return {
          title: "Blood Pressure",
          unit: "mmHg",
          color: "#ef4444",
          target: "120/80",
        };
      case "weight":
        return {
          title: "Weight",
          unit: "kg",
          color: "#3b82f6",
          target: "74.0",
        };
      case "heartRate":
        return {
          title: "Heart Rate",
          unit: "bpm",
          color: "#10b981",
          target: "70",
        };
      default:
        return { title: "", unit: "", color: "#6b7280", target: "" };
    }
  };

  const appointmentColors = ["#3b82f6", "#ef4444", "#f59e0b"];

  const trends = [
    {
      title: "Weight Loss",
      value: "1.6 kg",
      change: "-2.1%",
      trend: "down",
      color: "text-green-600",
      icon: TrendingUp,
    },
    {
      title: "Avg Heart Rate",
      value: "69 bpm",
      change: "-4.2%",
      trend: "down",
      color: "text-green-600",
      icon: Activity,
    },
    {
      title: "Blood Pressure",
      value: "117/77",
      change: "Stable",
      trend: "stable",
      color: "text-blue-600",
      icon: Heart,
    },
    {
      title: "Appointments",
      value: "6/10",
      change: "60% completed",
      trend: "up",
      color: "text-blue-600",
      icon: Calendar,
    },
  ];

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

        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Health Analytics
              </h2>
              <p className="text-gray-600">
                Track your health trends and progress over time
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1month">1 Month</SelectItem>
                  <SelectItem value="3months">3 Months</SelectItem>
                  <SelectItem value="6months">6 Months</SelectItem>
                  <SelectItem value="1year">1 Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <BarChart3 className="h-8 w-8 text-primary animate-pulse mx-auto mb-4" />
              <p>Loading health analytics...</p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Health Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {trends.map((trend, index) => (
                  <Card key={index} className="hover:shadow-lg transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">
                            {trend.title}
                          </p>
                          <p className="text-2xl font-bold text-gray-900">
                            {trend.value}
                          </p>
                          <p className={`text-sm ${trend.color}`}>
                            {trend.change}
                          </p>
                        </div>
                        <div className="bg-primary/10 rounded-full p-3">
                          <trend.icon className="h-6 w-6 text-primary" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Main Chart */}
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="flex items-center">
                            <BarChart3 className="h-5 w-5 mr-2" />
                            Health Trends
                          </CardTitle>
                          <CardDescription>
                            Track your vital signs over time
                          </CardDescription>
                        </div>
                        <Select
                          value={selectedMetric}
                          onValueChange={setSelectedMetric}
                        >
                          <SelectTrigger className="w-48">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="bloodPressure">
                              Blood Pressure
                            </SelectItem>
                            <SelectItem value="weight">Weight</SelectItem>
                            <SelectItem value="heartRate">
                              Heart Rate
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={getMetricData()}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="date"
                              tickFormatter={(value) =>
                                formatDateInIndiaTime(value)
                              }
                            />
                            <YAxis />
                            <Tooltip
                              labelFormatter={(value) =>
                                `${formatDateInIndiaTime(value)} (IST)`
                              }
                              formatter={(value) => [
                                selectedMetric === "bloodPressure"
                                  ? `${value} ${getMetricInfo().unit}`
                                  : `${value} ${getMetricInfo().unit}`,
                                getMetricInfo().title,
                              ]}
                            />
                            <Line
                              type="monotone"
                              dataKey="value"
                              stroke={getMetricInfo().color}
                              strokeWidth={3}
                              dot={{
                                fill: getMetricInfo().color,
                                strokeWidth: 2,
                                r: 6,
                              }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Appointments Chart */}
                <div>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Calendar className="h-5 w-5 mr-2" />
                        Appointments
                      </CardTitle>
                      <CardDescription>
                        Monthly appointment summary
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={healthData.appointments}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Bar
                              dataKey="completed"
                              fill="#3b82f6"
                              name="Completed"
                            />
                            <Bar
                              dataKey="cancelled"
                              fill="#ef4444"
                              name="Cancelled"
                            />
                            <Bar
                              dataKey="upcoming"
                              fill="#f59e0b"
                              name="Upcoming"
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Health Goals */}
              <div className="grid md:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Target className="h-5 w-5 mr-2" />
                      Health Goals
                    </CardTitle>
                    <CardDescription>
                      Your current health targets and progress
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <div>
                        <h4 className="font-semibold">Weight Goal</h4>
                        <p className="text-sm text-gray-600">Target: 72 kg</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600">
                          73.6 kg
                        </p>
                        <Badge className="bg-green-100 text-green-800">
                          On Track
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                      <div>
                        <h4 className="font-semibold">Blood Pressure</h4>
                        <p className="text-sm text-gray-600">Target: 120/80</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">
                          117/77
                        </p>
                        <Badge className="bg-green-100 text-green-800">
                          Excellent
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                      <div>
                        <h4 className="font-semibold">Exercise</h4>
                        <p className="text-sm text-gray-600">
                          Target: 150 min/week
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-purple-600">
                          120 min
                        </p>
                        <Badge className="bg-yellow-100 text-yellow-800">
                          Almost There
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Award className="h-5 w-5 mr-2" />
                      Health Achievements
                    </CardTitle>
                    <CardDescription>
                      Recent milestones and accomplishments
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                      <div className="bg-green-500 rounded-full p-2">
                        <Award className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold">Weight Loss Goal</h4>
                        <p className="text-sm text-gray-600">
                          Lost 1.6 kg in 3 months
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                      <div className="bg-blue-500 rounded-full p-2">
                        <Heart className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold">Heart Health</h4>
                        <p className="text-sm text-gray-600">
                          Improved resting heart rate
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                      <div className="bg-purple-500 rounded-full p-2">
                        <Calendar className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold">Regular Checkups</h4>
                        <p className="text-sm text-gray-600">
                          Completed 6 appointments
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
