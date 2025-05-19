import React from "react";
import MobileLayout from "@/components/mobile/MobileLayout";
import { MobileCard } from "@/components/ui/mobile-card";
import { Button } from "@/components/ui/button";
import { 
  User,
  PhoneCall, 
  Mail, 
  Shield, 
  Calendar, 
  FileText,
  Settings, 
  HelpCircle, 
  LogOut
} from "lucide-react";
import { useAppState } from "@/lib/hooks/useAppState";
import { useLocation } from "wouter";

const MobileProfile: React.FC = () => {
  const { state, logout } = useAppState();
  const [, setLocation] = useLocation();
  
  const handleLogout = () => {
    logout();
    setLocation("/");
  };
  
  return (
    <MobileLayout title="Profile">
      {/* Profile Card */}
      <MobileCard>
        <div className="flex flex-col items-center">
          <div className="h-20 w-20 rounded-full bg-gray-200 flex items-center justify-center mb-3">
            <User className="h-12 w-12 text-gray-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">{state.user?.fullName}</h2>
          <p className="text-sm text-gray-500">Bond #{state.user?.bondId}</p>
          
          <div className="flex w-full mt-4 gap-3">
            <Button variant="outline" className="flex-1 justify-center items-center">
              <PhoneCall className="h-4 w-4 mr-2" />
              Call
            </Button>
            <Button variant="outline" className="flex-1 justify-center items-center">
              <Mail className="h-4 w-4 mr-2" />
              Email
            </Button>
          </div>
        </div>
      </MobileCard>
      
      {/* Personal Information */}
      <MobileCard title="Personal Information">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Full Name</span>
            <span className="text-sm font-medium">{state.user?.fullName}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Bond ID</span>
            <span className="text-sm font-medium">{state.user?.bondId}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Email</span>
            <span className="text-sm font-medium">{state.user?.email}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Phone</span>
            <span className="text-sm font-medium">{state.user?.phoneNumber}</span>
          </div>
        </div>
      </MobileCard>
      
      {/* Account Settings */}
      <MobileCard title="Account Settings">
        <nav className="space-y-1">
          <Button variant="ghost" className="w-full justify-start">
            <Shield className="h-4 w-4 mr-3 text-primary" />
            <span>Security Settings</span>
          </Button>
          <Button variant="ghost" className="w-full justify-start">
            <Bell className="h-4 w-4 mr-3 text-primary" />
            <span>Notification Preferences</span>
          </Button>
          <Button variant="ghost" className="w-full justify-start">
            <Settings className="h-4 w-4 mr-3 text-primary" />
            <span>App Settings</span>
          </Button>
        </nav>
      </MobileCard>
      
      {/* Support */}
      <MobileCard title="Support">
        <nav className="space-y-1">
          <Button variant="ghost" className="w-full justify-start">
            <HelpCircle className="h-4 w-4 mr-3 text-primary" />
            <span>Help Center</span>
          </Button>
          <Button variant="ghost" className="w-full justify-start">
            <PhoneCall className="h-4 w-4 mr-3 text-primary" />
            <span>Contact Bond Agent</span>
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-3" />
            <span>Logout</span>
          </Button>
        </nav>
      </MobileCard>
      
      <div className="text-center text-xs text-gray-400 mt-4 mb-8">
        <p>App Version 1.0.0</p>
        <p className="mt-1">© 2023 BondTrack. All rights reserved.</p>
      </div>
    </MobileLayout>
  );
};

function Bell(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      {...props}
    >
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
    </svg>
  );
}

export default MobileProfile;
