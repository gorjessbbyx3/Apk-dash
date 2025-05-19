import React from "react";
import { useLocation } from "wouter";
import { AppStateProvider, useAppState } from "@/lib/hooks/useAppState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Shield, Phone, Users, Calendar, ArrowRight, LogIn } from "lucide-react";

const AppSelector = () => {
  const [, setLocation] = useLocation();
  const { state, login } = useAppState();

  if (state.isLoggedIn) {
    setLocation(state.currentView === "admin" ? "/admin" : "/mobile");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <section className="space-y-6">
          <div className="text-center">
            <div className="bg-gradient-to-br from-primary to-primary-dark h-full w-full flex items-center justify-center text-white">
              <div className="text-center p-4">
                <Shield className="h-16 w-16 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Northup Bail Bonds</h3>
                <p className="text-sm">Mobile Client Application</p>
              </div>
            </div>
          </div>
        </section>
      </div>
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p>© 2025 Northup Bail Bonds. All rights reserved.</p>
          <p className="text-sm text-gray-400 mt-2">This is a demo application for demonstration purposes only.</p>
        </div>
      </footer>
    </div>
  );
};

const AppWrapper: React.FC = () => {
  return (
    <AppStateProvider>
      <AppSelector />
    </AppStateProvider>
  );
};

export default AppWrapper;