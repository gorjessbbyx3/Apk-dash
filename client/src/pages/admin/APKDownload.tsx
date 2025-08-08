import React, { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Download, Upload, Smartphone, QrCode, Info, AlertTriangle, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

const APKDownload: React.FC = () => {
  const [serverUrl, setServerUrl] = useState(window.location.origin);
  const { toast } = useToast();

  // Check APK availability
  const { data: apkStatus, isLoading, refetch } = useQuery({
    queryKey: ['/api/download/app.apk'],
    queryFn: async () => {
      try {
        const response = await fetch("/api/download/app.apk", { method: 'HEAD' });
        return { available: response.ok, size: response.headers.get('content-length') };
      } catch {
        return { available: false, size: null };
      }
    },
  });

  const handleDownload = async () => {
    try {
      const response = await fetch("/api/download/app.apk");
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to download APK");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = "BondTracker.apk";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Download Started",
        description: "The APK file is being downloaded.",
      });
    } catch (error: any) {
      toast({
        title: "Download Failed",
        description: error.message || "Could not download the APK file.",
        variant: "destructive",
      });
    }
  };

  const handleBuildAPK = async () => {
    try {
      toast({
        title: "Building APK",
        description: "Starting APK build process...",
      });

      const response = await fetch("/api/build/android", { method: 'POST' });
      if (!response.ok) {
        throw new Error("Build failed");
      }

      // Refetch APK status after build
      setTimeout(() => {
        refetch();
      }, 2000);

      toast({
        title: "Build Complete",
        description: "APK has been built successfully.",
      });
    } catch (error) {
      toast({
        title: "Build Failed",
        description: "Could not build the APK.",
        variant: "destructive",
      });
    }
  };

  const generateQRCode = () => {
    const downloadUrl = `${serverUrl}/api/download/app.apk`;

    // Create QR code data URL (in production, use a proper QR code library)
    const qrData = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(downloadUrl)}`;

    // Open QR code in new window
    window.open(qrData, '_blank');

    toast({
      title: "QR Code Generated",
      description: "QR code for APK download opened in new tab.",
    });
  };

  const formatFileSize = (bytes: string | null) => {
    if (!bytes) return 'Unknown size';
    const size = parseInt(bytes);
    if (size < 1024) return `${size} bytes`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <AdminLayout title="Mobile App Distribution">
      <Tabs defaultValue="download">
        <TabsList className="mb-4">
          <TabsTrigger value="download">Download Page</TabsTrigger>
          <TabsTrigger value="upload">Upload New Version</TabsTrigger>
        </TabsList>

        <TabsContent value="download">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Client Mobile App</CardTitle>
                <CardDescription>
                  Download the Android APK for clients to install directly
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h3 className="font-medium">Current Version</h3>
                      <p className="text-sm text-gray-500">1.0.0</p>
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-medium">Size</h3>
                      <p className="text-sm text-gray-500">{apkStatus?.size ? formatFileSize(apkStatus.size) : 'Loading...'}</p>
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-medium">Released</h3>
                      <p className="text-sm text-gray-500">May 19, 2025</p>
                    </div>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>APK Installation Instructions</AlertTitle>
                    <AlertDescription>
                      When downloading the APK, users may need to enable installation from unknown sources
                      in their device settings.
                    </AlertDescription>
                  </Alert>

                  <div className="flex flex-col gap-4">
                    <Button
                      className="w-full"
                      onClick={handleDownload}
                      disabled={!apkStatus?.available || isLoading}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download APK ({apkStatus?.size ? formatFileSize(apkStatus.size) : 'N/A'})
                    </Button>
                    <Button variant="outline" onClick={generateQRCode} disabled={!apkStatus?.available}>
                      <QrCode className="mr-2 h-4 w-4" />
                      Generate QR Code for Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Installation Guide</CardTitle>
                <CardDescription>
                  Help your clients install the Northup Bail Bonds app
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-medium">Step 1: Download the APK</h3>
                    <p className="text-sm text-gray-600">
                      Provide this link to your clients, or have them scan the QR code.
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <h3 className="font-medium">Step 2: Allow Installation</h3>
                    <p className="text-sm text-gray-600">
                      Go to Settings → Security → Enable "Unknown Sources" or "Install unknown apps."
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <h3 className="font-medium">Step 3: Install the App</h3>
                    <p className="text-sm text-gray-600">
                      Open the downloaded file and follow the on-screen instructions.
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <h3 className="font-medium">Step 4: Login Credentials</h3>
                    <p className="text-sm text-gray-600">
                      Provide login credentials to clients from the Client Credentials section.
                    </p>
                  </div>

                  <Alert variant="destructive" className="mt-4">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Important</AlertTitle>
                    <AlertDescription>
                      Remind clients that they need to allow location access for the check-in feature to work properly.
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Client Download Page</CardTitle>
              <CardDescription>
                Preview of the page clients will see to download the app
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-100 p-6 rounded-lg border max-w-lg mx-auto">
                <div className="text-center mb-6">
                  <Smartphone className="h-12 w-12 mx-auto text-primary mb-2" />
                  <h2 className="text-2xl font-bold">Northup Bail Bonds</h2>
                  <p className="text-gray-500">Mobile Client Application</p>
                </div>

                <div className="bg-white p-4 rounded shadow-sm mb-6">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="font-medium">Current Version</h3>
                      <p className="text-sm text-gray-500">1.0.0</p>
                    </div>
                    <Button onClick={handleDownload} disabled={!apkStatus?.available || isLoading}>
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </div>
                  <p className="text-sm text-gray-600">
                    This app helps you manage your bail bond requirements with daily check-ins, court date reminders, and payment submissions.
                  </p>
                </div>

                <div className="text-sm text-gray-500 text-center">
                  <p>If you have any issues installing the app, please contact your bail bond agent.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload">
          <Card>
            <CardHeader>
              <CardTitle>Upload New APK Version</CardTitle>
              <CardDescription>
                Update the mobile application for clients
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="version">Version Number</Label>
                  <Input
                    id="version"
                    value="1.0.0" // Hardcoded version, should be dynamic
                    placeholder="1.0.0"
                    readOnly // Make version read-only, as it's managed by build process
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="apk-file">Build APK</Label>
                  <Button onClick={handleBuildAPK} disabled={isLoading}>
                    <Upload className="mr-2 h-4 w-4" />
                    Build and Upload New APK
                  </Button>
                  <p className="text-xs text-gray-500">
                    This will build a new Android APK and make it available for download.
                  </p>
                </div>

                {isLoading && (
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Build Progress</Label>
                      <span className="text-sm">Building...</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div className="bg-primary h-2.5 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                )}

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>Version History</AlertTitle>
                  <AlertDescription>
                    <p className="mb-2">Previous versions can still be accessed by clients who haven't updated.</p>
                    <div className="text-sm">
                      <div className="flex justify-between py-1 border-b">
                        <span>Version 1.0.0</span>
                        <span className="text-gray-500">May 19, 2025</span>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default APKDownload;