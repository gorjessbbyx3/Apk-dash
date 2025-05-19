import React from "react";
import { useLocation } from "wouter";
import MobileLayout from "@/components/mobile/MobileLayout";
import { MobileCard } from "@/components/ui/mobile-card";
import { useAppState } from "@/lib/hooks/useAppState";
import { 
  Bell, 
  CheckCircle, 
  MapPin, 
  FileText, 
  ChevronRight, 
  User,
  Clock
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const MobileHome: React.FC = () => {
  const { state } = useAppState();
  const [, setLocation] = useLocation();
  
  // Get today's date for the last check-in
  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  
  // Get tomorrow's date for next check-in
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowFormatted = tomorrow.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  
  // Navigate to check-in page
  const handleCheckIn = () => {
    setLocation("/mobile/check-in");
  };
  
  // Navigate to payment page
  const handleUploadReceipt = () => {
    setLocation("/mobile/payments");
  };
  
  return (
    <MobileLayout>
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Hello, {state.user?.fullName?.split(' ')[0]}</h1>
            <p className="text-sm text-gray-500">Bond #{state.user?.bondId}</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 overflow-hidden">
            <User size={24} />
          </div>
        </div>
      </div>
      
      {/* Status Card */}
      <MobileCard title="Compliance Status">
        <div className="flex items-center justify-between mb-2">
          <Badge className="bg-accent hover:bg-accent flex items-center px-2 py-1">
            <CheckCircle className="h-3 w-3 mr-1" />
            <span className="text-xs">Compliant</span>
          </Badge>
        </div>
        <div className="flex justify-between items-center bg-gray-50 p-2 rounded-lg">
          <div className="text-xs">
            <p className="text-gray-500">Last check-in</p>
            <p className="font-medium text-gray-800">Today at 8:32 AM</p>
          </div>
          <div className="text-xs text-right">
            <p className="text-gray-500">Next check-in</p>
            <p className="font-medium text-gray-800">Tomorrow 8:00 AM</p>
          </div>
        </div>
      </MobileCard>
      
      {/* Action Required Card */}
      <MobileCard title="Action Required">
        <div className="flex flex-col gap-3">
          <MobileCard 
            variant="primary"
            isAction
            onClick={handleCheckIn}
            className="mb-0"
          >
            <div className="flex items-center">
              <MapPin className="mr-3 h-5 w-5" />
              <span className="font-medium">Daily Check-in</span>
            </div>
          </MobileCard>
          
          <MobileCard 
            variant="secondary"
            isAction
            onClick={handleUploadReceipt}
            className="mb-0"
          >
            <div className="flex items-center">
              <FileText className="mr-3 h-5 w-5" />
              <span className="font-medium">Upload Payment Receipt</span>
            </div>
          </MobileCard>
        </div>
      </MobileCard>
      
      {/* Court Dates Card */}
      <MobileCard 
        title="Upcoming Court Dates"
        icon={<button className="text-primary text-sm font-medium">See All</button>}
      >
        {/* Court Date Item */}
        <div className="flex items-start space-x-3 mb-3 pb-3 border-b border-gray-100">
          <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary bg-opacity-10 flex flex-col items-center justify-center">
            <span className="text-primary font-bold text-sm">APR</span>
            <span className="text-primary font-bold text-lg">15</span>
          </div>
          <div className="flex-grow">
            <h3 className="font-medium text-gray-800">Status Hearing</h3>
            <p className="text-xs text-gray-500">9:00 AM • County Courthouse</p>
            <p className="text-xs text-gray-600 mt-1">15 days away</p>
          </div>
          <div className="flex-shrink-0">
            <Bell className="h-5 w-5 text-amber-500" />
          </div>
        </div>
        
        {/* Court Date Item */}
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary bg-opacity-10 flex flex-col items-center justify-center">
            <span className="text-primary font-bold text-sm">MAY</span>
            <span className="text-primary font-bold text-lg">20</span>
          </div>
          <div className="flex-grow">
            <h3 className="font-medium text-gray-800">Trial Date</h3>
            <p className="text-xs text-gray-500">10:30 AM • County Courthouse</p>
            <p className="text-xs text-gray-600 mt-1">50 days away</p>
          </div>
          <div className="flex-shrink-0">
            <Bell className="h-5 w-5 text-gray-300" />
          </div>
        </div>
      </MobileCard>
      
      {/* Payment History Card */}
      <MobileCard 
        title="Payment History"
        icon={<button className="text-primary text-sm font-medium">See All</button>}
      >
        {/* Payment Item */}
        <div className="flex items-start space-x-3 mb-3 pb-3 border-b border-gray-100">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-accent bg-opacity-10 flex items-center justify-center">
            <CheckCircle className="h-5 w-5 text-accent" />
          </div>
          <div className="flex-grow">
            <div className="flex justify-between">
              <h3 className="font-medium text-gray-800">Payment Received</h3>
              <span className="font-semibold text-gray-800">$250.00</span>
            </div>
            <p className="text-xs text-gray-500">Mar 28, 2023 • Confirmed</p>
          </div>
        </div>
        
        {/* Payment Item */}
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-amber-500 bg-opacity-10 flex items-center justify-center">
            <Clock className="h-5 w-5 text-amber-500" />
          </div>
          <div className="flex-grow">
            <div className="flex justify-between">
              <h3 className="font-medium text-gray-800">Payment Pending</h3>
              <span className="font-semibold text-gray-800">$250.00</span>
            </div>
            <p className="text-xs text-gray-500">Apr 15, 2023 • Awaiting verification</p>
          </div>
        </div>
      </MobileCard>
    </MobileLayout>
  );
};

export default MobileHome;
