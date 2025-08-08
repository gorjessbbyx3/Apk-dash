import React, { ReactNode } from "react";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import StatusBar from "./StatusBar";
import BottomNavigation from "./BottomNavigation";

interface MobileLayoutProps {
  children: ReactNode;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  hideBottomNav?: boolean;
}

export const MobileLayout: React.FC<MobileLayoutProps> = ({ 
  children, 
  title, 
  showBack = false, 
  onBack, 
  hideBottomNav = false 
}) => {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      setLocation('/mobile');
    }
  };
  return (
    <div className="flex justify-center min-h-screen bg-gray-100">
      <div className="mobile-view bg-gray-50 relative max-w-[414px] border-[10px] border-gray-200 rounded-[36px] p-5 pt-6 overflow-y-auto h-[740px]">
        <div className="mobile-notch fixed top-0 left-1/2 transform -translate-x-1/2 w-[180px] h-[24px] bg-gray-800 rounded-b-[14px] z-10"></div>
        
        <StatusBar />
        
        {/* Header */}
        {(title || showBack) && (
          <div className="mb-5">
            <div className="flex items-center">
              {showBack && (
                <button 
                  className="mr-2 h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-100" 
                  onClick={handleBack}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
              )}
              {title && (
                <h1 className="text-xl font-bold text-gray-800">{title}</h1>
              )}
            </div>
          </div>
        )}
        
        {/* Main Content */}
        <main className="pb-16">
          {children}
        </main>
        
        {/* Bottom Navigation */}
        {!hideBottomNav && <BottomNavigation />}
      </div>
    </div>
  );
};

export default MobileLayout;
