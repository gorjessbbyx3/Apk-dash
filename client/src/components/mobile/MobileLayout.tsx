import React, { ReactNode } from "react";
import StatusBar from "./StatusBar";
import BottomNavigation from "./BottomNavigation";

interface MobileLayoutProps {
  children: ReactNode;
  title?: string;
  showBackButton?: boolean;
  onBack?: () => void;
  hideBottomNav?: boolean;
}

const MobileLayout: React.FC<MobileLayoutProps> = ({ 
  children, 
  title, 
  showBackButton = false, 
  onBack, 
  hideBottomNav = false 
}) => {
  return (
    <div className="flex justify-center min-h-screen bg-gray-100">
      <div className="mobile-view bg-gray-50 relative max-w-[414px] border-[10px] border-gray-200 rounded-[36px] p-5 pt-6 overflow-y-auto h-[740px]">
        <div className="mobile-notch fixed top-0 left-1/2 transform -translate-x-1/2 w-[180px] h-[24px] bg-gray-800 rounded-b-[14px] z-10"></div>
        
        <StatusBar />
        
        {/* Header */}
        {(title || showBackButton) && (
          <div className="mb-5">
            <div className="flex items-center">
              {showBackButton && (
                <button 
                  className="mr-2 h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-100" 
                  onClick={onBack}
                >
                  <span className="material-icons">arrow_back</span>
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
