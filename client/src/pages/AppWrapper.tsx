import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { AppStateProvider, useAppState, demoUsers } from "@/lib/hooks/useAppState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Shield, Phone, Users, Calendar, ArrowRight, LogIn, Smartphone } from "lucide-react";
import AdminLogin from "./AdminLogin"; // Import AdminLogin component

// Placeholder for actual mobile components, replace with your implementations
const MobileHome = () => <div>Mobile Home</div>;
const MobileCheckIn = () => <div>Mobile Check-In</div>;
const MobileCourts = () => <div>Mobile Courts</div>;
const MobilePayment = () => <div>Mobile Payment</div>;
const MobileMessages = () => <div>Mobile Messages</div>;
const MobileProfile = () => <div>Mobile Profile</div>;

// Placeholder for actual admin components, replace with your implementations
const AdminDashboard = () => <div>Admin Dashboard</div>;
const AdminClients = () => <div>Admin Clients</div>;
const AdminCheckIns = () => <div>Admin Check-Ins</div>;
const AdminPayments = () => <div>Admin Payments</div>;
const AdminCourtDates = () => <div>Admin Court Dates</div>;
const APKDownload = () => <div>APK Download Page</div>;
const ClientCredentials = () => <div>Client Credentials</div>;

// Helper function to format file size
const formatFileSize = (bytes: number, decimals = 2): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};


// Main app selector with landing page for Northup Bail Bonds
const AppSelector: React.FC = () => {
  const { state, setCurrentView, login } = useAppState();
  const [, setLocation] = useLocation();

  // Handle view change and redirect
  useEffect(() => {
    if (state.isLoggedIn) {
      if (state.currentView === "client") {
        setLocation("/mobile/home");
      } else {
        setLocation("/admin/dashboard");
      }
    }
  }, [state.currentView, state.isLoggedIn, setLocation]);

  const handleDemoClick = () => {
    setCurrentView("client");
    login(demoUsers.client);
  };

  const handleSignInClick = () => {
    setCurrentView("admin");
    login(demoUsers.admin); // This will be replaced by actual login logic
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Header/Navigation */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-primary mr-2" />
            <h1 className="text-2xl font-bold text-gray-800">Northup Bail Bonds</h1>
          </div>
          <Button
            onClick={handleSignInClick}
            variant="outline"
            className="flex items-center"
          >
            <LogIn className="h-4 w-4 mr-2" />
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Bail Bond Management Made Simple</h2>
            <p className="text-xl text-gray-600 mb-8">
              Our mobile application helps clients stay on track with check-ins, court dates, and payments, while giving bail agents powerful tools to manage their clients.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                className="px-6 py-2 text-lg flex items-center"
                onClick={() => window.location.href = "/api/download/app.apk"}
              >
                <Download className="h-5 w-5 mr-2" />
                Download APK
              </Button>
              <Button
                variant="outline"
                className="px-6 py-2 text-lg flex items-center"
                onClick={handleDemoClick}
              >
                Try Demo
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </div>
          </div>
          <div className="hidden md:flex justify-center">
            <div className="relative w-64 h-[500px] bg-gray-200 rounded-[40px] shadow-2xl overflow-hidden border-8 border-gray-800">
              <div className="absolute top-0 w-32 h-6 bg-gray-800 left-1/2 transform -translate-x-1/2 rounded-b-lg"></div>
              <div className="bg-gradient-to-br from-primary to-primary-dark h-full w-full flex items-center justify-center text-white">
                <div className="text-center p-4">
                  <Shield className="h-16 w-16 mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-2">Northup Bail Bonds</h3>
                  <p className="text-sm">Mobile Client Application</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="pt-6">
                <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-4">
                  <Phone className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Daily Check-ins</h3>
                <p className="text-gray-600">
                  GPS-verified check-ins with real-time location tracking and verification.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-4">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Court Date Tracking</h3>
                <p className="text-gray-600">
                  Never miss a court date with automated reminders and calendar integration.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Agent Communication</h3>
                <p className="text-gray-600">
                  Direct messaging between clients and bail agents for better communication.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p>© 2025 Northup Bail Bonds. All rights reserved.</p>
          <p className="text-sm text-gray-400 mt-2">This is a demo application for demonstration purposes only.</p>
        </div>
      </footer>
    </div>
  );
};

// --- Client Portal Routes ---
const ClientPortal: React.FC = () => {
  const { state } = useAppState();
  const [, setLocation] = useLocation();

  // Mock data for APK status
  const [apkStatus, setApkStatus] = React.useState<{ available: boolean; size: number | null }>({ available: false, size: null });
  const [isLoading, setIsLoading] = React.useState(false);

  // Simulate fetching APK status
  useEffect(() => {
    const timer = setTimeout(() => {
      setApkStatus({ available: true, size: 25 * 1024 * 1024 }); // 25MB
    }, 2000); // Simulate build time
    return () => clearTimeout(timer);
  }, []);

  const handleDownload = () => {
    setIsLoading(true);
    // In a real app, this would trigger a file download
    console.log("Initiating APK download...");
    setTimeout(() => {
      setIsLoading(false);
      alert("Download started!");
    }, 1500);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <div className="bg-gray-50 p-6 rounded-lg border max-w-lg mx-auto shadow-sm">
        <div className="text-center mb-6">
          <Smartphone className="h-12 w-12 mx-auto text-primary mb-2" />
          <h2 className="text-2xl font-bold text-gray-900">Northup Bail Bonds</h2>
          <p className="text-gray-600">Mobile Client Application</p>
        </div>

        <div className="bg-white p-4 rounded-md shadow-sm mb-6 border">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-medium text-gray-900">Latest Version</h3>
              <p className="text-sm text-gray-500">v1.0.0 - Production Ready</p>
            </div>
            <Button
              onClick={handleDownload}
              disabled={!apkStatus?.available || isLoading}
              className="bg-primary hover:bg-primary/90"
            >
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
          </div>
          <p className="text-sm text-gray-600 mb-3">
            Comprehensive bail bond management with daily check-ins, court reminders, secure payments, and direct communication with your agent.
          </p>
          <div className="flex justify-between text-xs text-gray-500">
            <span>Size: {apkStatus?.size ? formatFileSize(apkStatus.size) : 'Calculating...'}</span>
            <span>Status: {apkStatus?.available ? 'Available' : 'Building...'}</span>
          </div>
        </div>

        <div className="text-sm text-gray-500 text-center">
          <p>Need help? Contact your bail bond agent for installation assistance.</p>
          <p className="mt-1 text-xs">Compatible with Android 6.0+</p>
        </div>
      </div>
      <Button variant="link" className="mt-6" onClick={() => setLocation('/')}>
        Back to Landing Page
      </Button>
    </div>
  );
};


const AppWrapper: React.FC = () => {
  const { state } = useAppState();

  const currentPath = window.location.pathname;

  // Mobile routes
  if (state.currentView === "client") {
    switch (currentPath) {
      case "/mobile/home":
        return <MobileHome />;
      case "/mobile/check-in":
        return <MobileCheckIn />;
      case "/mobile/courts":
        return <MobileCourts />;
      case "/mobile/payment":
        return <MobilePayment />;
      case "/mobile/messages":
        return <MobileMessages />;
      case "/mobile/profile":
        return <MobileProfile />;
      case "/mobile/download": // Client download page route
        return <ClientPortal />;
      default:
        return <MobileHome />;
    }
  }

  // Admin routes
  if (state.currentView === "admin") {
    // Check if user is authenticated and has admin role
    if (!state.isLoggedIn || !state.user || state.user.role !== 'admin') {
      return <AdminLogin />;
    }

    switch (currentPath) {
      case "/admin":
      case "/admin/dashboard":
        return <AdminDashboard />;
      case "/admin/clients":
        return <AdminClients />;
      case "/admin/check-ins":
        return <AdminCheckIns />;
      case "/admin/payments":
        return <AdminPayments />;
      case "/admin/court-dates":
        return <AdminCourtDates />;
      case "/admin/apk-download":
        return <APKDownload />;
      case "/admin/client-credentials":
        return <ClientCredentials />;
      default:
        return <AdminDashboard />;
    }
  }

  // Default to AppSelector if no other view matches or state is not set
  return <AppSelector />;
};

export default AppWrapper;