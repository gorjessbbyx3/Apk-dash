import React from "react";
import { useLocation, Link } from "wouter";
import { 
  LogOut, 
  User, 
  Settings, 
  DollarSign,
  Calendar,
  MapPin,
  Users,
  LayoutDashboard,
  Shield,
  Download,
  Smartphone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/lib/hooks/useAppState";

interface SidebarProps {
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const [location] = useLocation();
  const { logout } = useAppState();
  
  const navItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: <LayoutDashboard className="h-5 w-5" />
    },
    {
      name: "Clients",
      path: "/admin/clients",
      icon: <Users className="h-5 w-5" />
    },
    {
      name: "Client Credentials",
      path: "/admin/client-credentials",
      icon: <User className="h-5 w-5" />
    },
    {
      name: "Check-ins",
      path: "/admin/check-ins",
      icon: <MapPin className="h-5 w-5" />
    },
    {
      name: "Court Dates",
      path: "/admin/court-dates",
      icon: <Calendar className="h-5 w-5" />
    },
    {
      name: "Payments",
      path: "/admin/payments",
      icon: <DollarSign className="h-5 w-5" />
    },
    {
      name: "App Distribution",
      path: "/admin/apk-download",
      icon: <Smartphone className="h-5 w-5" />
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: <Settings className="h-5 w-5" />
    }
  ];
  
  return (
    <div className={`w-64 bg-gray-800 text-white p-4 rounded-l-xl flex flex-col h-full ${className}`}>
      <div className="flex items-center justify-center space-x-2 mb-8 p-2">
        <Shield className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold">Northup Bail Bonds</h1>
      </div>
      
      <nav className="flex-1">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.path;
            
            return (
              <li key={item.path}>
                <Link href={item.path}>
                  <a className={`w-full flex items-center space-x-3 p-3 rounded-lg ${isActive 
                    ? "bg-gray-700 text-white" 
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}>
                    {item.icon}
                    <span>{item.name}</span>
                  </a>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="mt-auto pt-8">
        <div className="border-t border-gray-700 pt-4">
          <div className="flex items-center space-x-3 p-3">
            <div className="w-9 h-9 rounded-full bg-gray-600 flex items-center justify-center">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium">Admin User</p>
              <p className="text-xs text-gray-400">admin@bailbonds.com</p>
            </div>
          </div>
          <Button 
            variant="secondary" 
            className="w-full bg-gray-700 hover:bg-gray-600 mt-2"
            onClick={logout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
