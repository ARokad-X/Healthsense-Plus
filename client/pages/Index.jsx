import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  Calendar,
  FileText,
  BarChart3,
  Shield,
  Users,
  Clock,
  ChevronRight,
  Stethoscope,
  Activity,
  UserCheck,
  Database,
} from "lucide-react";

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-medical-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="bg-primary rounded-xl p-2">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                HealthSense<span className="text-primary">Plus</span>
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/login">
                <Button
                  variant="ghost"
                  className="text-gray-700 hover:text-primary"
                >
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button className="bg-primary hover:bg-primary/90">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <Badge className="mb-6 bg-medical-100 text-medical-700 hover:bg-medical-200">
            🩺 Advanced Healthcare Management Platform
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Revolutionize Your
            <span className="text-primary block">Healthcare Experience</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Connect patients, doctors, and healthcare providers on a unified
            platform. Streamline appointments, manage medical records, and track
            health analytics with HealthSensePlus.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/register">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-lg px-8 py-4"
              >
                Start Your Journey
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/demo">
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 py-4 border-medical-300 hover:bg-medical-50"
              >
                Watch Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">10K+</div>
              <div className="text-gray-600">Active Patients</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">500+</div>
              <div className="text-gray-600">Certified Doctors</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">50K+</div>
              <div className="text-gray-600">Appointments Booked</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">99.9%</div>
              <div className="text-gray-600">Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-medical-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need for Modern Healthcare
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Comprehensive tools designed for patients, doctors, and healthcare
              administrators
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Patient Features */}
            <Card className="group hover:shadow-xl transition-all duration-300 border-medical-200">
              <CardContent className="p-6">
                <div className="bg-blue-100 rounded-xl p-3 w-fit mb-4 group-hover:bg-blue-200 transition-colors">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Patient Portal</h3>
                <p className="text-gray-600 mb-4">
                  Book appointments, view medical records, upload documents, and
                  track your health journey.
                </p>
                <ul className="space-y-2 text-sm text-gray-500">
                  <li>• Easy appointment booking</li>
                  <li>• Secure medical records</li>
                  <li>• Health analytics dashboard</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-medical-200">
              <CardContent className="p-6">
                <div className="bg-green-100 rounded-xl p-3 w-fit mb-4 group-hover:bg-green-200 transition-colors">
                  <Stethoscope className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Doctor Dashboard</h3>
                <p className="text-gray-600 mb-4">
                  Manage appointments, access patient records, and provide
                  quality care efficiently.
                </p>
                <ul className="space-y-2 text-sm text-gray-500">
                  <li>• Appointment management</li>
                  <li>• Patient history access</li>
                  <li>• Secure communication</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-medical-200">
              <CardContent className="p-6">
                <div className="bg-purple-100 rounded-xl p-3 w-fit mb-4 group-hover:bg-purple-200 transition-colors">
                  <Calendar className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Smart Scheduling</h3>
                <p className="text-gray-600 mb-4">
                  Advanced booking system with real-time availability and
                  automated reminders.
                </p>
                <ul className="space-y-2 text-sm text-gray-500">
                  <li>• Real-time availability</li>
                  <li>• Automated reminders</li>
                  <li>• Flexible rescheduling</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-medical-200">
              <CardContent className="p-6">
                <div className="bg-orange-100 rounded-xl p-3 w-fit mb-4 group-hover:bg-orange-200 transition-colors">
                  <FileText className="h-6 w-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">EMR Management</h3>
                <p className="text-gray-600 mb-4">
                  Secure electronic medical records with easy upload,
                  organization, and sharing.
                </p>
                <ul className="space-y-2 text-sm text-gray-500">
                  <li>• Document upload & storage</li>
                  <li>• Organized by date/visit</li>
                  <li>• Controlled access sharing</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-medical-200">
              <CardContent className="p-6">
                <div className="bg-red-100 rounded-xl p-3 w-fit mb-4 group-hover:bg-red-200 transition-colors">
                  <BarChart3 className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Health Analytics</h3>
                <p className="text-gray-600 mb-4">
                  Track health trends, visualize data, and gain insights into
                  your wellness journey.
                </p>
                <ul className="space-y-2 text-sm text-gray-500">
                  <li>• Health trend tracking</li>
                  <li>• Interactive charts</li>
                  <li>• Progress monitoring</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-medical-200">
              <CardContent className="p-6">
                <div className="bg-teal-100 rounded-xl p-3 w-fit mb-4 group-hover:bg-teal-200 transition-colors">
                  <Shield className="h-6 w-6 text-teal-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Admin Control</h3>
                <p className="text-gray-600 mb-4">
                  Comprehensive administration tools for managing users,
                  approvals, and analytics.
                </p>
                <ul className="space-y-2 text-sm text-gray-500">
                  <li>• User management</li>
                  <li>• Doctor approvals</li>
                  <li>• System analytics</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-primary/10 rounded-full p-4 w-fit mx-auto mb-6">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Your Data Security is Our Priority
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Built with enterprise-grade security, HIPAA compliance, and robust
              authentication to keep your sensitive healthcare data protected.
            </p>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-green-100 rounded-full p-3 w-fit mx-auto mb-3">
                  <UserCheck className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">JWT Authentication</h3>
                <p className="text-gray-600 text-sm">
                  Secure token-based authentication with role-based access
                  control
                </p>
              </div>
              <div className="text-center">
                <div className="bg-blue-100 rounded-full p-3 w-fit mx-auto mb-3">
                  <Database className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-2">Encrypted Storage</h3>
                <p className="text-gray-600 text-sm">
                  All data encrypted at rest and in transit with industry
                  standards
                </p>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 rounded-full p-3 w-fit mx-auto mb-3">
                  <Activity className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="font-semibold mb-2">HIPAA Compliant</h3>
                <p className="text-gray-600 text-sm">
                  Full compliance with healthcare privacy and security
                  regulations
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-medical-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Transform Your Healthcare Experience?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of patients and doctors already using HealthSensePlus
            to deliver better healthcare outcomes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button
                size="lg"
                variant="secondary"
                className="text-lg px-8 py-4"
              >
                Start Free Trial
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-primary"
              >
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Heart className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold">HealthSensePlus</span>
              </div>
              <p className="text-gray-400">
                Advanced healthcare management platform connecting patients,
                doctors, and administrators.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Patients</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link to="/book-appointment" className="hover:text-white">
                    Book Appointment
                  </Link>
                </li>
                <li>
                  <Link to="/medical-records" className="hover:text-white">
                    Medical Records
                  </Link>
                </li>
                <li>
                  <Link to="/health-analytics" className="hover:text-white">
                    Health Analytics
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Doctors</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link to="/doctor-portal" className="hover:text-white">
                    Doctor Portal
                  </Link>
                </li>
                <li>
                  <Link to="/patient-management" className="hover:text-white">
                    Patient Management
                  </Link>
                </li>
                <li>
                  <Link to="/schedule" className="hover:text-white">
                    Schedule
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link to="/help" className="hover:text-white">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 HealthSensePlus. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
