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
import { Heart, ArrowLeft, MessageCircle } from "lucide-react";

export default function PlaceholderPage({ title, description, icon }) {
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

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <Card className="border-medical-200 shadow-xl">
            <CardHeader className="text-center pb-6">
              <div className="mx-auto mb-4 bg-medical-100 rounded-full p-4 w-fit">
                {icon || <Heart className="h-8 w-8 text-primary" />}
              </div>
              <CardTitle className="text-3xl font-bold text-gray-900">
                {title}
              </CardTitle>
              <CardDescription className="text-lg text-gray-600 mt-2">
                {description}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <p className="text-gray-500">
                This page is currently under development. Our team is working
                hard to bring you amazing features!
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/">
                  <Button
                    variant="outline"
                    className="inline-flex items-center"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                  </Button>
                </Link>
                <Button className="bg-primary hover:bg-primary/90 inline-flex items-center">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Request Feature
                </Button>
              </div>

              <div className="pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  Want this page prioritized? Let us know by clicking the button
                  above or{" "}
                  <Link to="/contact" className="text-primary hover:underline">
                    contacting our team
                  </Link>
                  .
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
