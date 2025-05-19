import React from "react";
import { Battery, Wifi, SignalHigh } from "lucide-react";

interface StatusBarProps {
  className?: string;
}

const StatusBar: React.FC<StatusBarProps> = ({ className }) => {
  const [time, setTime] = React.useState(getCurrentTime());
  
  React.useEffect(() => {
    const interval = setInterval(() => {
      setTime(getCurrentTime());
    }, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, []);
  
  function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }
  
  return (
    <div className={`flex justify-between items-center mt-2 mb-4 ${className}`}>
      <div className="text-xs font-semibold text-gray-800">{time}</div>
      <div className="flex items-center space-x-1">
        <SignalHigh className="h-4 w-4" />
        <Wifi className="h-4 w-4" />
        <Battery className="h-4 w-4" />
      </div>
    </div>
  );
};

export default StatusBar;
