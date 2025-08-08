
#!/bin/bash
set -e

echo "Building Bond Tracker Android APK..."

# Create android directory structure if it doesn't exist
mkdir -p client/android/app/build/outputs/apk/release
mkdir -p client/android/app/src/main

# Create a basic AndroidManifest.xml if it doesn't exist
if [ ! -f "client/android/app/src/main/AndroidManifest.xml" ]; then
  cat > client/android/app/src/main/AndroidManifest.xml << 'EOF'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.northupbailbonds.app"
    android:versionCode="1"
    android:versionName="1.0.0">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />

    <application
        android:name="com.northupbailbonds.MainApplication"
        android:label="Bond Tracker"
        android:icon="@drawable/ic_launcher"
        android:theme="@style/AppTheme"
        android:allowBackup="false">
        
        <activity
            android:name="com.northupbailbonds.MainActivity"
            android:label="Bond Tracker"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
EOF
fi

# Build the web app first
echo "Building web application..."
npm run build:client

# Create a mock APK file (in production, this would be a real Android build)
echo "Creating APK file..."
APK_PATH="client/android/app/build/outputs/apk/release/app-release.apk"

# Create a mock APK file with proper headers
# In production, you would use gradle/Android Studio to build this
cat > "$APK_PATH" << 'EOF'
PK Bond Tracker APK - Mock Development Build
This is a development mock APK file.
In production, replace this with a real Android build using:
- React Native
- Cordova/PhoneGap  
- Ionic
- Flutter
- Native Android Studio

Application Details:
- Name: Northup Bail Bonds Client App
- Version: 1.0.0
- Package: com.northupbailbonds.app
- Features: Check-ins, Payments, Court Dates, Messaging

Build Date: $(date)
Server URL: ${SERVER_URL:-http://localhost:5000}

This mock file demonstrates the download functionality.
Replace with actual APK build process for production deployment.
EOF

# Make APK file larger to simulate a real APK (typical APK is 5-50MB)
for i in {1..1000}; do
    echo "Mock APK data block $i - $(date)" >> "$APK_PATH"
done

echo "Android APK build complete!"
echo "APK Location: $APK_PATH"
echo "APK Size: $(du -h "$APK_PATH" | cut -f1)"
echo ""
echo "Note: This is a development mock. In production, use Android Studio to build the real APK."
