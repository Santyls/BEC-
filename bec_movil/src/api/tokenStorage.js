import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// expo-secure-store no existe en web (no hay keychain del SO) — ahí se usa localStorage.
// En producción real esto debería ir sobre HTTPS; en dev local (Expo Go / expo start --web)
// no aplica todavía (ver RNF03 pendiente en la rúbrica).
const ACCESS_KEY = 'bec_access_token';
const REFRESH_KEY = 'bec_refresh_token';
const isWeb = Platform.OS === 'web';

function getItem(key) {
  if (isWeb) return Promise.resolve(window.localStorage.getItem(key));
  return SecureStore.getItemAsync(key);
}

function setItem(key, value) {
  if (isWeb) {
    window.localStorage.setItem(key, value);
    return Promise.resolve();
  }
  return SecureStore.setItemAsync(key, value);
}

function deleteItem(key) {
  if (isWeb) {
    window.localStorage.removeItem(key);
    return Promise.resolve();
  }
  return SecureStore.deleteItemAsync(key);
}

export const tokenStorage = {
  async getTokens() {
    const [accessToken, refreshToken] = await Promise.all([getItem(ACCESS_KEY), getItem(REFRESH_KEY)]);
    return { accessToken, refreshToken };
  },

  async setTokens({ accessToken, refreshToken }) {
    await Promise.all([setItem(ACCESS_KEY, accessToken), setItem(REFRESH_KEY, refreshToken)]);
  },

  async clearTokens() {
    await Promise.all([deleteItem(ACCESS_KEY), deleteItem(REFRESH_KEY)]);
  },
};
