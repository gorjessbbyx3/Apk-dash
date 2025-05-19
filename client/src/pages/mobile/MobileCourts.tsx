import React from "react";
import { useQuery } from "@tanstack/react-query";
import MobileLayout from "@/components/mobile/MobileLayout";
import { MobileCard } from "@/components/ui/mobile-card";
import { Button } from "@/components/ui/button";
import { Bell, Calendar } from "lucide-react";
import { useAppState } from "@/lib/hooks/useAppState";

const MobileCourts: React.FC = () => {
  const { state } = useAppState();

  // Fetch court dates for the current user
  const { data: courtDates, isLoading } = useQuery({
    queryKey: [`/api/users/${state.user?.id}/court-dates`],
    enabled: !!state.user?.id,
  });

  // Calculate days away from now
  const getDaysAway = (dateString: string) => {
    const today = new Date();
    const courtDate = new Date(dateString);
    const diffTime = courtDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Format date for display
  const formatDateDisplay = (dateString: string) => {
    const date = new Date(dateString);
    return {
      month: date.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
      day: date.getDate(),
      time: date.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      location: "County Courthouse", // This would come from the API in a real app
    };
  };

  // Toggle notification for a court date
  const toggleNotification = (id: number) => {
    console.log("Toggle notification for court date:", id);
    // In a real app, this would update the notification preference in the API
  };

  const setReminder = async (item: any) => {
    try {
      // Set day before reminder
      const dayBefore = new Date(item.date);
      dayBefore.setDate(dayBefore.getDate() - 1);
      
      // Set hour before reminder
      const hourBefore = new Date(item.date);
      hourBefore.setHours(hourBefore.getHours() - 1);

      // Create reminders in native calendar if available
      if ('Notification' in window) {
        await Notification.requestPermission();
        
        // Day before notification
        new Notification('Court Date Reminder', {
          body: `You have a court date tomorrow: ${item.title}`,
          tag: `court-${item.id}-day`,
          requireInteraction: true
        });

        // Hour before notification
        new Notification('Court Date Reminder', {
          body: `You have a court date in 1 hour: ${item.title}`,
          tag: `court-${item.id}-hour`,
          requireInteraction: true
        });
      }

      // Update the court date to mark notifications as set
      await apiRequest('/api/court-dates/' + item.id, {
        method: 'PATCH',
        body: JSON.stringify({ notificationSent: true })
      });

      toast({
        title: "Reminders set",
        description: "You'll be notified 1 day and 1 hour before the court date",
      });
    } catch (error) {
      console.error('Error setting reminder:', error);
      toast({
        title: "Error",
        description: "Could not set reminders for this court date",
        variant: "destructive"
      });
    }
  };

  return (
    <MobileLayout title="Court Dates">
      <div className="mb-4">
        <Button className="w-full flex justify-between items-center bg-primary text-white">
          <span className="flex items-center">
            <Calendar className="mr-2 h-5 w-5" />
            Add to Calendar
          </span>
          <ChevronRightIcon />
        </Button>
      </div>

      <MobileCard title="Upcoming Court Dates">
        {isLoading ? (
          <div className="py-4 text-center text-gray-500">Loading court dates...</div>
        ) : courtDates && courtDates.length > 0 ? (
          <div className="space-y-4">
            {/* This would map through actual court dates in a real app */}
            <CourtDateItem 
              month="APR"
              day={15}
              title="Status Hearing"
              time="9:00 AM"
              location="County Courthouse"
              daysAway={15}
              isActive={true}
              onToggleNotification={() => toggleNotification(1)}
              setReminder={setReminder}
              item={{id: 1}}
            />
            <CourtDateItem 
              month="MAY"
              day={20}
              title="Trial Date"
              time="10:30 AM"
              location="County Courthouse"
              daysAway={50}
              isActive={false}
              onToggleNotification={() => toggleNotification(2)}
              setReminder={setReminder}
              item={{id: 2}}
            />
          </div>
        ) : (
          <div className="py-4 text-center text-gray-500">No upcoming court dates</div>
        )}
      </MobileCard>

      <MobileCard title="Past Court Dates">
        <CourtDateItem 
          month="MAR"
          day={10}
          title="Initial Appearance"
          time="11:00 AM"
          location="County Courthouse"
          daysAway={-20}
          isPast={true}
          isActive={false}
          onToggleNotification={() => {}}
          setReminder={() => {}}
          item={{}}
        />
      </MobileCard>
    </MobileLayout>
  );
};

interface CourtDateItemProps {
  month: string;
  day: number;
  title: string;
  time: string;
  location: string;
  daysAway: number;
  isPast?: boolean;
  isActive: boolean;
  onToggleNotification: () => void;
  setReminder: (item: any) => void;
  item: any;
}

const CourtDateItem: React.FC<CourtDateItemProps> = ({
  month,
  day,
  title,
  time,
  location,
  daysAway,
  isPast = false,
  isActive,
  onToggleNotification,
  setReminder,
  item
}) => {
  return (
    <div className={`flex items-start space-x-3 ${isPast ? 'opacity-60' : ''}`}>
      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary bg-opacity-10 flex flex-col items-center justify-center">
        <span className="text-primary font-bold text-sm">{month}</span>
        <span className="text-primary font-bold text-lg">{day}</span>
      </div>
      <div className="flex-grow">
        <h3 className="font-medium text-gray-800">{title}</h3>
        <p className="text-xs text-gray-500">{time} • {location}</p>
        <p className="text-xs text-gray-600 mt-1">
          {isPast ? 'Completed' : (
            daysAway === 0 ? 'Today' : 
            daysAway === 1 ? 'Tomorrow' : 
            `${daysAway} days away`
          )}
        </p>
      </div>
      {!isPast && (
        <div className="flex-shrink-0">
          <Button 
            variant="ghost" 
            size="icon" 
            className={`h-8 w-8 ${isActive ? 'text-amber-500' : 'text-gray-300'}`}
            onClick={() => {
              onToggleNotification();
              setReminder(item);
            }}
          >
            <Bell className="h-5 w-5" />
            {isActive && <span className="sr-only">Reminders set</span>}
          </Button>
        </div>
      )}
    </div>
  );
};

function ChevronRightIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

export default MobileCourts;