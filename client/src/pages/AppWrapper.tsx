import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { AppStateProvider, useAppState, demoUsers } from "@/lib/hooks/useAppState";
import { Button } from "@/components/ui/button";

// Main app selector with client and admin buttons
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

  const handleClientClick = () => {
    setCurrentView("client");
    login(demoUsers.client);
  };

  const handleAdminClick = () => {
    setCurrentView("admin");
    login(demoUsers.admin);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-4 flex items-center justify-center">
          <span className="material-icons text-primary mr-2">security</span>
          BondTrack
        </h1>
        <p className="text-gray-600">Bail Bond Management System</p>
      </div>
      
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">Select View Mode</h2>
        
        <div className="space-y-4">
          <Button
            onClick={handleClientClick}
            className="w-full py-6 text-lg"
            variant="default"
          >
            <span className="material-icons mr-2">smartphone</span>
            Client Mobile App
          </Button>
          
          <Button
            onClick={handleAdminClick}
            className="w-full py-6 text-lg"
            variant="outline"
          >
            <span className="material-icons mr-2">desktop_windows</span>
            Admin Dashboard
          </Button>
        </div>
      </div>
      
      <div className="mt-8 text-sm text-gray-500 text-center">
        <p>This is a demo application, no actual login required.</p>
        <p>Choose a view to see the functionality.</p>
      </div>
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
