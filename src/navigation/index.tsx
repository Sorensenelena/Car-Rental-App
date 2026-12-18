import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { registerRootComponent } from 'expo';

import HomeScreen from '../../screens/Home';
import ProfileScreen from '../../screens/Profile';
import ProfileSectionScreen from '../../screens/Profile_section';
import SearchResultsScreen from '../../screens/Search_results';
import BookingDetailsScreen from '../../screens/Booking_details';
import BookingSummaryScreen from '../../screens/Booking_summary';
import BookingPaymentScreen from '../../screens/Booking_payment';
import BookingConfirmedScreen from '../../screens/Booking_confirmed';
import SignupScreen from '../../screens/signup';
import StartScreen from '../../screens/Start';
import LoginScreen from '../../screens/login';
import MapScreen from '../../screens/Map';
import { RootStackParamList } from '../../types';
import '../../firebaseConfig';
import { AuthProvider } from '../AuthContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

function App() {
  return (
    <AuthProvider>
      <NavigationContainer>

        <Stack.Navigator initialRouteName="Start">

          <Stack.Screen name="Start" component={StartScreen} options={{ headerShown: false }} />

          <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />

          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />

          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Map"
            component={MapScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SearchResults"
            component={SearchResultsScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
              name="Booking_details" 
              component={BookingDetailsScreen}
              options={{ headerShown: false }}
            />
          <Stack.Screen
            name="BookingSummary"
            component={BookingSummaryScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookingPayment"
            component={BookingPaymentScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookingConfirmed"
            component={BookingConfirmedScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ProfileSection"
            component={ProfileSectionScreen}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}

registerRootComponent(App);
