import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Monitor, Apple } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [deviceType, setDeviceType] = useState<'android' | 'ios' | 'desktop' | 'unknown'>('unknown');

  useEffect(() => {
    // Detect device type
    const userAgent = navigator.userAgent.toLowerCase();
    if (/android/.test(userAgent)) {
      setDeviceType('android');
    } else if (/iphone|ipad|ipod/.test(userAgent)) {
      setDeviceType('ios');
    } else if (/windows|macintosh|linux/.test(userAgent)) {
      setDeviceType('desktop');
    }

    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches || 
        (window.navigator as any).standalone === true) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowInstallPrompt(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Show install prompt after 2 seconds if not installed
    const timer = setTimeout(() => {
      if (!isInstalled && !sessionStorage.getItem('installPromptDismissed')) {
        setShowInstallPrompt(true);
      }
    }, 2000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      clearTimeout(timer);
    };
  }, [isInstalled]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // Chrome/Edge automatic install
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowInstallPrompt(false);
      }
    } else {
      // Manual instructions for different devices
      showManualInstructions();
    }
  };

  const showManualInstructions = () => {
    let instructions = '';
    
    switch (deviceType) {
      case 'android':
        instructions = `Android Installation:
        
1. Open Chrome browser menu (⋮)
2. Select "Add to Home Screen" or "Install App"
3. Tap "Install" or "Add"
4. App will be added to your home screen`;
        break;
        
      case 'ios':
        instructions = `iPhone/iPad Installation:
        
1. Open this website in Safari browser
2. Tap the Share button (⬆️) at the bottom
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add" in the top right corner
5. App will appear on your home screen`;
        break;
        
      case 'desktop':
        instructions = `Desktop Installation:
        
1. Look for install icon (⬇️) in address bar
2. Click the install icon
3. Click "Install" in the popup
4. App will open in its own window`;
        break;
        
      default:
        instructions = `Installation Instructions:
        
1. Open browser menu
2. Look for "Add to Home Screen" or "Install App"
3. Follow the prompts to install
4. App will be available on your device`;
    }
    
    alert(instructions);
  };

  const handleDismiss = () => {
    setShowInstallPrompt(false);
    sessionStorage.setItem('installPromptDismissed', 'true');
  };

  // Don't show if already installed or dismissed
  if (isInstalled || sessionStorage.getItem('installPromptDismissed')) {
    return null;
  }

  if (!showInstallPrompt) {
    return null;
  }

  const getDeviceIcon = () => {
    switch (deviceType) {
      case 'android':
        return <Smartphone className="h-6 w-6 text-green-600" />;
      case 'ios':
        return <Apple className="h-6 w-6 text-gray-800" />;
      case 'desktop':
        return <Monitor className="h-6 w-6 text-blue-600" />;
      default:
        return <Download className="h-6 w-6 text-blue-600" />;
    }
  };

  const getInstallText = () => {
    switch (deviceType) {
      case 'android':
        return 'Install Android App';
      case 'ios':
        return 'Add to iPhone';
      case 'desktop':
        return 'Install Desktop App';
      default:
        return 'Install App';
    }
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50">
      <div className="bg-white rounded-xl shadow-2xl border border-gray-200 p-6 animate-slide-up">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl mr-4 shadow-lg">
              {getDeviceIcon()}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Install Zenith Tutors</h3>
              <p className="text-sm text-gray-600">Get the native app experience</p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>
        
        <div className="space-y-3 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
            Works offline
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
            Fast loading
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
            Native app feel
          </div>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={handleInstallClick}
            className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3 rounded-lg font-semibold text-sm hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center"
          >
            <Download className="h-4 w-4 mr-2" />
            {getInstallText()}
          </button>
          <button
            onClick={handleDismiss}
            className="px-4 py-3 text-gray-600 text-sm hover:bg-gray-100 rounded-lg transition-colors"
          >
            Later
          </button>
        </div>

        {/* Device-specific hint */}
        <div className="mt-3 text-xs text-gray-500 text-center">
          {deviceType === 'ios' && "Use Safari browser for best experience"}
          {deviceType === 'android' && "Chrome browser recommended"}
          {deviceType === 'desktop' && "Available for Windows, Mac & Linux"}
        </div>
      </div>
    </div>
  );
}