import React from "react";
import { useLocation, Link } from "wouter";
import { Home, Calendar, DollarSign, MessageCircle } from "lucide-react";

interface BottomNavigationProps {
  className?: string;
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({ className }) => {
  const [location] = useLocation();
  
  const isActive = (path: string) => location === path;
  
  return (
    <div className={`fixed bottom-0 left-0 right-0 max-w-[374px] bg-white rounded-t-xl shadow-lg mx-auto p-3 flex justify-around border-t border-gray-100 ${className}`}>
      <Link href="/mobile/home">
        <a className={`flex flex-col items-center px-3 py-1 ${isActive('/mobile/home') ? 'text-primary' : 'text-gray-400'}`}>
          <Home className="h-5 w-5" />
          <span className="text-xs mt-1 font-medium">Home</span>
        </a>
      </Link>
      
      <Link href="/mobile/courts">
        <a className={`flex flex-col items-center px-3 py-1 ${isActive('/mobile/courts') ? 'text-primary' : 'text-gray-400'}`}>
          <Calendar className="h-5 w-5" />
          <span className="text-xs mt-1 font-medium">Courts</span>
        </a>
      </Link>
      
      <Link href="/mobile/payments">
        <a className={`flex flex-col items-center px-3 py-1 ${isActive('/mobile/payments') ? 'text-primary' : 'text-gray-400'}`}>
          <DollarSign className="h-5 w-5" />
          <span className="text-xs mt-1 font-medium">Payments</span>
        </a>
      </Link>
      
      <Link href="/mobile/messages">
        <a className={`flex flex-col items-center px-3 py-1 ${isActive('/mobile/messages') ? 'text-primary' : 'text-gray-400'}`}>
          <MessageCircle className="h-5 w-5" />
          <span className="text-xs mt-1 font-medium">Messages</span>
        </a>
      </Link>
    </div>
  );
};

export default BottomNavigation;
