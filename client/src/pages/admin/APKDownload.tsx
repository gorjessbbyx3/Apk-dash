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

const APKDownload: React.FC = () => {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [apkVersion, setApkVersion] = useState("1.0.0");
  
  const validateVersion = (version: string) => {
    const versionRegex = /^\d+\.\d+\.\d+$/;
    return versionRegex.test(version);
  };
  const [uploadProgress, setUploadProgress] = useState(0);

  // In a production app, this would come from the server
  const currentApkInfo = {
    version: "1.0.0",
    size: "15.4 MB",
    uploadDate: "May 19, 2025",
    url: "#download-link" // This would be a real URL in production
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Validate file type
      if (!file.name.endsWith('.apk')) {
        toast({
          title: "Invalid file type",
          description: "Please select a valid APK file.",
          variant: "destructive"
        });
        return;
      }

      // Validate file size (100MB max)
      if (file.size > 100 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "APK file must be smaller than 100MB.",
          variant: "destructive"
        });
        return;
      }

      setFile(file);
      toast({
        title: "File selected",
        description: `${file.name} (${(file.size / (1024 * 1024)).toFixed(2)}MB)`
      });
    }
  };

  const handleUpload = () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please select an APK file to upload.",
        variant: "destructive"
      });
      return;
    }

    if (!validateVersion(apkVersion)) {
      toast({
        title: "Invalid version",
        description: "Version must be in format X.Y.Z (e.g. 1.0.0)",
        variant: "destructive"
      });
      return;
    }

    // Simulate upload progress
    setIsUploading(true);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          toast({
            title: "Upload complete",
            description: `APK version ${apkVersion} has been uploaded successfully.`
          });
          return 0;
        }
        return prev + 10;
      });
    }, 500);
  };

  const generateQRCode = () => {
    // In a real app, this would generate a QR code for the APK download
    toast({
      title: "QR Code Generated",
      description: "Scan this code with a mobile device to download the app."
    });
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
                      <p className="text-sm text-gray-500">{currentApkInfo.version}</p>
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-medium">Size</h3>
                      <p className="text-sm text-gray-500">{currentApkInfo.size}</p>
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-medium">Released</h3>
                      <p className="text-sm text-gray-500">{currentApkInfo.uploadDate}</p>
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
                      onClick={() => window.location.href = '/api/download/app.apk'}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download APK ({currentApkInfo.size})
                    </Button>
                    <Button variant="outline" onClick={generateQRCode}>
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
                      <p className="text-sm text-gray-500">{currentApkInfo.version}</p>
                    </div>
                    <Button>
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
                    value={apkVersion} 
                    onChange={(e) => setApkVersion(e.target.value)} 
                    placeholder="1.0.0" 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="apk-file">APK File</Label>
                  <Input
                    id="apk-file"
                    type="file"
                    accept=".apk"
                    onChange={handleFileChange}
                  />
                  <p className="text-xs text-gray-500">Select an APK file to upload (maximum size: 100MB)</p>
                </div>
                
                {isUploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Upload Progress</Label>
                      <span className="text-sm">{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-primary h-2.5 rounded-full" 
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                
                <div className="flex justify-end">
                  <Button 
                    onClick={handleUpload} 
                    disabled={!file || isUploading}
                  >
                    {isUploading ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload APK
                      </>
                    )}
                  </Button>
                </div>
                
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