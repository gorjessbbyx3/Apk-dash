import React, { useState } from "react";
import { useLocation } from "wouter";
import MobileLayout from "@/components/mobile/MobileLayout";
import { MobileCard } from "@/components/ui/mobile-card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Frown, Fingerprint, CheckCircle, Camera } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAppState } from "@/lib/hooks/useAppState";

const MobileCheckIn: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { state } = useAppState();
  const [verificationMethod, setVerificationMethod] = useState<"face" | "fingerprint">("face");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBack = () => {
    setLocation("/mobile/home");
  };

  const handleSubmitCheckIn = async () => {
    if (!state.user) return;

    setIsSubmitting(true);

    try {
      // Get current position with high accuracy
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error("Geolocation is not supported by this device"));
          return;
        }

        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000, // Increased timeout to 10 seconds
          maximumAge: 0
        });
      });

      const { latitude, longitude, accuracy } = position.coords;

      // In a production app, we would reverse geocode to get the address
      // For now, we'll use coordinates as the address
      const locationAddress = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

      // In a real app we would check if this location is within an allowed zone
      // For this demo, we'll consider it in the zone if it's a valid location
      const isWithinZone = true; // Placeholder for actual zone check

      // Send check-in data to API
      await apiRequest("POST", "/api/check-ins", {
        userId: state.user.id,
        timestamp: new Date(),
        latitude,
        longitude,
        locationAddress,
        isWithinZone,
        verificationMethod,
        verified: true,
        accuracy,
        speed: position.coords.speed ?? 0, // Handle potential undefined speed
        isLive: true
      });

      toast({
        title: "Check-in complete",
        description: "Your location has been verified and recorded",
        variant: "default",
      });

      // Redirect back to home
      setTimeout(() => {
        setLocation("/mobile/home");
      }, 1500);
    } catch (error: any) { // Catching 'any' for broader error handling
      console.error("Check-in failed:", error);
      // Provide more specific error messages if possible
      let errorMessage = "Please try again.";
      if (error.message.includes("Only secure origins are allowed")) {
        errorMessage = "Geolocation requires a secure context (HTTPS).";
      } else if (error.message.includes("User denied Geolocation")) {
        errorMessage = "Geolocation permission denied. Please allow location access.";
      } else if (error.message.includes("Timeout expired")) {
        errorMessage = "Geolocation request timed out. Please try again.";
      } else if (error.code === 3) { // Geolocation error code for timeout
        errorMessage = "Geolocation request timed out. Please try again.";
      }
      
      toast({
        title: "Check-in failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MobileLayout 
      title="Daily Check-in" 
      showBackButton 
      onBack={handleBack}
      hideBottomNav
    >
      {/* Map View */}
      <div className="mb-4 bg-gray-200 h-64 rounded-xl overflow-hidden relative flex items-center justify-center">
        <div className="absolute inset-0 bg-gray-300">
          {/* In a real app, this would be a React Native Maps component */}
          <div className="text-center pt-12 text-gray-600">
            <Camera className="mx-auto h-12 w-12 mb-2" />
            <p>Map view would appear here</p>
            <p className="text-xs mt-2">Using React Native Maps in the real app</p>
          </div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 flex items-center justify-center">
            <span className="text-primary" style={{ fontSize: "48px", position: "relative" }}>
              <MapPin />
              <div className="absolute bottom-0 w-4 h-4 bg-primary rounded-full animate-ping"></div>
            </span>
          </div>
        </div>
      </div>

      {/* Location Info */}
      <MobileCard title="Your Location">
        <p className="text-gray-600 text-sm">123 Main Street, Anytown, CA 12345</p>
        <div className="flex items-center mt-2">
          <CheckCircle className="text-accent text-sm mr-1" />
          <p className="text-xs text-accent">Within allowed check-in area</p>
        </div>
      </MobileCard>

      {/* Verification Method */}
      <MobileCard title="Verify Your Identity">
        <div className="flex space-x-4 mb-4">
          <Button 
            variant={verificationMethod === "face" ? "default" : "outline"}
            className={`flex-1 flex flex-col items-center justify-center py-5 ${
              verificationMethod === "face" ? "bg-primary/10 text-primary hover:text-primary hover:bg-primary/20" : ""
            }`}
            onClick={() => setVerificationMethod("face")}
          >
            <Frown className="mb-1 h-5 w-5" />
            <span className="text-xs font-medium">Face ID</span>
          </Button>

          <Button 
            variant={verificationMethod === "fingerprint" ? "default" : "outline"}
            className={`flex-1 flex flex-col items-center justify-center py-5 ${
              verificationMethod === "fingerprint" ? "bg-primary/10 text-primary hover:text-primary hover:bg-primary/20" : ""
            }`}
            onClick={() => setVerificationMethod("fingerprint")}
          >
            <Fingerprint className="mb-1 h-5 w-5" />
            <span className="text-xs font-medium">Fingerprint</span>
          </Button>
        </div>

        <Button 
          className="w-full" 
          onClick={handleSubmitCheckIn}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Processing..." : "Complete Check-in"}
        </Button>
      </MobileCard>
    </MobileLayout>
  );
};

export default MobileCheckIn;

// Custom MapPin icon for the check-in location
function MapPin() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z" fill="currentColor" />
      <path d="M12 22C16 17 20 13.4183 20 10C20 5.58172 16.4183 2 12 2C7.58172 2 4 5.58172 4 10C4 13.4183 8 17 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}