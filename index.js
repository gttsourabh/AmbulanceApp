/**
 * @format
 */

// Must be first: locks text size so device font-size settings don't affect the app
import './src/utils/disableFontScaling';
import { AppRegistry } from 'react-native';
import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';
import App from './App';
import { name as appName } from './app.json';

import { parseEmergencyTripPayload } from './src/utils/emergencyNotificationHandler';
import { logRemoteMessage } from './src/services/notificationService';
import { storage } from './src/storage/storage';
import { STORAGE_KEYS } from './src/storage/storageKeys';
import Geolocation from '@react-native-community/geolocation';

// Configure Geolocation globally for background / headless execution:
// - skipPermissionRequests: prevents PermissionsModule from crashing when Activity is null (app killed)
// - locationProvider: 'playServices' enables Google Play Services FusedLocationProviderClient
Geolocation.setRNConfiguration({
    skipPermissionRequests: true,
    locationProvider: 'playServices',
});

// Register background and quit-state FCM message handler
const messagingInstance = getMessaging();
setBackgroundMessageHandler(messagingInstance, async remoteMessage => {
    logRemoteMessage('BACKGROUND / QUIT STATE MESSAGE', remoteMessage);

    const emergencyData = parseEmergencyTripPayload(remoteMessage?.data || remoteMessage);
    console.log('🔔 [FCM BACKGROUND] parsed as emergency trip:', Boolean(emergencyData));
    if (emergencyData) {
        console.log('🚨 [BACKGROUND] Caching incoming emergency trip:', emergencyData);
        await storage.set(STORAGE_KEYS.PENDING_EMERGENCY_REQUEST, emergencyData);
    }
});

AppRegistry.registerComponent(appName, () => App);
