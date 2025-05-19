import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { AppStateProvider, useAppState, demoUsers } from "@/lib/hooks/useAppState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Shield, Phone, Users, Calendar, ArrowRight, LogIn } from "lucide-react";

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

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (isAdmin: boolean) => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...loginForm,
          isMobile: !isAdmin
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Login failed');
      }

      const user = await response.json();
      setCurrentView(isAdmin ? "admin" : "client");
      login(user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoClick = () => handleLogin(false);
  const handleSignInClick = () => handleLogin(true);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Header/Navigation */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-primary mr-2" />
            <h1 className="text-2xl font-bold text-gray-800">Northup Bail Bonds</h1>
          </div>
          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Username"
              className="px-3 py-2 border rounded"
              value={loginForm.username}
              onChange={(e) => setLoginForm(prev => ({ ...prev, username: e.target.value }))}
            />
            <input
              type="password"
              placeholder="Password"
              className="px-3 py-2 border rounded"
              value={loginForm.password}
              onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
            />
            <Button 
              onClick={handleSignInClick}
              variant="outline"
              className="flex items-center"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="animate-spin mr-2">⌛</span>
              ) : (
                <LogIn className="h-4 w-4 mr-2" />
              )}
              Sign In
            </Button>
          </div>
          {error && <p className="text-red-500 mt-2">{error}</p>}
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
                onClick={() => window.location.href = "/api/mobile/download-latest-apk"}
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

// Wrap the app selector with the app state provider
const AppWrapper: React.FC = () => {
  return (
    <AppStateProvider>
      <AppSelector />
    </AppStateProvider>
  );
};

export default AppWrapper;
