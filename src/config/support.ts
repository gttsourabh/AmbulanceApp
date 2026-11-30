import { Linking } from 'react-native';

export const SUPPORT_PHONE_RAW = '+917026054447';
export const SUPPORT_PHONE_DISPLAY = '+91 70260 54447';

/**
 * Opens the device phone dialer with the support contact number.
 */
export const dialSupport = () => {
    return Linking.openURL(`tel:${SUPPORT_PHONE_RAW}`);
};
