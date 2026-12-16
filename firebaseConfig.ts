// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence, Auth } from 'firebase/auth';
import { getDataConnect, connectDataConnectEmulator } from 'firebase/data-connect';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { connectorConfig } from './src/dataconnect-generated';

// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA-9zG_83toTXdRqlPD7HoJ594Gz0LNSOo",
  authDomain: "car-rental-app-490db.firebaseapp.com",
  projectId: "car-rental-app-490db",
  storageBucket: "car-rental-app-490db.firebasestorage.app",
  messagingSenderId: "497870403342",
  appId: "1:497870403342:web:566e7df3aa0a62c4d3095f"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

let auth: Auth;
try {
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch {
  auth = getAuth(app);
}
export { auth };

export const dataConnect = getDataConnect(app, connectorConfig);

