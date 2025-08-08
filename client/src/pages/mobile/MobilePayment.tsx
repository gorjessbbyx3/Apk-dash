import React, { useState } from "react";
import { useLocation } from "wouter";
import MobileLayout from "@/components/mobile/MobileLayout";
import { MobileCard } from "@/components/ui/mobile-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Camera, ImagePlus } from "lucide-react";
import { useAppState } from "@/lib/hooks/useAppState";
import { apiRequest } from "@/lib/queryClient";

const MobilePayment: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { state } = useAppState();

  const [amount, setAmount] = useState("250.00");
  const [paymentDate, setPaymentDate] = useState(formatDate(new Date()));
  const [paymentMethod, setPaymentMethod] = useState("Money Order");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptImage, setReceiptImage] = useState<File | null>(null); // Added state for receipt image

  function formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  const handleBack = () => {
    setLocation("/mobile/home");
  };

  const handleSubmitReceipt = async () => {
    if (!state.user) return;
    if (!receiptImage) {
      toast({
        title: "Missing Receipt",
        description: "Please upload a receipt image.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Convert receipt image to base64
      const formData = new FormData();
      formData.append('receipt', receiptImage);

      // Upload receipt first
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      if (!uploadResponse.ok) {
        throw new Error(`Receipt upload failed with status ${uploadResponse.status}`);
      }

      const { receiptUrl } = await uploadResponse.json();

      // Send payment data to API
      await apiRequest("POST", "/api/payments", {
        userId: state.user.id,
        amount: parseFloat(amount),
        paymentDate: new Date(paymentDate),
        paymentMethod: paymentMethod,
        status: "pending",
        receiptImageUrl: receiptUrl,
        notes: "Uploaded via mobile app",
        deviceInfo: {
          platform: navigator.platform,
          userAgent: navigator.userAgent
        }
      });

      toast({
        title: "Payment receipt submitted",
        description: "Your payment is pending verification",
        variant: "default",
      });

      // Redirect back to home
      setTimeout(() => {
        setLocation("/mobile/home");
      }, 1500);
    } catch (error) {
      console.error("Payment submission failed:", error);
      toast({
        title: "Submission failed",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setReceiptImage(event.target.files[0]);
    }
  };

  return (
    <MobileLayout 
      title="Upload Receipt" 
      showBackButton 
      onBack={handleBack}
      hideBottomNav
    >
      {/* Payment Information */}
      <MobileCard title="Payment Details">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500">Payment Amount</label>
            <div className="relative mt-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">$</span>
              </div>
              <Input 
                type="text" 
                className="pl-7" 
                placeholder="0.00" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500">Payment Date</label>
            <Input 
              type="date" 
              className="mt-1" 
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-3">
          <label className="text-xs text-gray-500">Payment Method</label>
          <Select 
            value={paymentMethod} 
            onValueChange={(value) => setPaymentMethod(value)}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Select payment method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Money Order">Money Order</SelectItem>
              <SelectItem value="Cash">Cash</SelectItem>
              <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </MobileCard>

      {/* Receipt Upload */}
      <MobileCard title="Upload Receipt Image">
        <label htmlFor="receipt-upload" className="cursor-pointer">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center mb-4" style={{ minHeight: "200px" }}>
            {receiptImage ? (
              <img src={URL.createObjectURL(receiptImage)} alt="Receipt Preview" className="max-h-full max-w-full object-contain"/>
            ) : (
              <>
                <ImagePlus className="text-gray-400 h-12 w-12 mb-2" />
                <p className="text-sm text-gray-500 text-center mb-2">Tap to upload a photo of your receipt</p>
                <p className="text-xs text-gray-400 text-center">Supported formats: JPG, PNG</p>
              </>
            )}
          </div>
        </label>
        <Input 
          id="receipt-upload"
          type="file" 
          accept="image/png, image/jpeg"
          className="hidden"
          onChange={handleImageUpload}
        />

        <div className="flex space-x-3 mb-4">
          <Button 
            variant="outline" 
            className="flex-1 flex items-center justify-center"
            onClick={() => document.getElementById('receipt-upload')?.click()}
          >
            <Camera className="h-4 w-4 mr-1" />
            <span className="text-sm">Camera</span>
          </Button>
          <Button 
            variant="outline" 
            className="flex-1 flex items-center justify-center"
            onClick={() => document.getElementById('receipt-upload')?.click()}
          >
            <ImagePlus className="h-4 w-4 mr-1" />
            <span className="text-sm">Gallery</span>
          </Button>
        </div>

        <Button 
          className="w-full" 
          variant="secondary"
          onClick={handleSubmitReceipt}
          disabled={isSubmitting || !receiptImage}
        >
          {isSubmitting ? "Submitting..." : "Submit Receipt"}
        </Button>
      </MobileCard>
    </MobileLayout>
  );
};

export default MobilePayment;