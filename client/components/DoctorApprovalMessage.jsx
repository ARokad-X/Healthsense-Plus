import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Heart, Clock, Mail, Shield } from "lucide-react";

const DoctorApprovalMessage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2">
            <div className="bg-primary rounded-xl p-2">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              HealthSense<span className="text-primary">Plus</span>
            </h1>
          </Link>
        </div>

        <Card>
          <CardHeader className="text-center">
            <div className="bg-yellow-100 rounded-full p-3 w-fit mx-auto mb-4">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <CardTitle className="text-2xl">Account Pending Approval</CardTitle>
            <CardDescription className="text-base">
              Your doctor account is currently under review
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2 flex items-center">
                <Shield className="h-4 w-4 mr-2" />
                What happens next?
              </h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Our admin team will review your medical credentials</li>
                <li>
                  • License verification typically takes 1-2 business days
                </li>
                <li>• You'll receive an email notification when approved</li>
                <li>
                  • Once approved, you can login and access your doctor
                  dashboard
                </li>
              </ul>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2 flex items-center">
                <Mail className="h-4 w-4 mr-2" />
                Need help?
              </h3>
              <p className="text-sm text-green-800 mb-3">
                If you have questions about your application status, please
                contact our support team.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="border-green-300 text-green-700 hover:bg-green-100"
              >
                Contact Support
              </Button>
            </div>

            <div className="text-center pt-4 border-t">
              <p className="text-sm text-gray-600 mb-4">
                Already approved? Try logging in again
              </p>
              <div className="space-x-3">
                <Link to="/login">
                  <Button variant="outline">Back to Login</Button>
                </Link>
                <Link to="/">
                  <Button>Go Home</Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DoctorApprovalMessage;
