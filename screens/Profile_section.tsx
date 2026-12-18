import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../src/AuthContext';
import { MOCK_ACCOUNT } from '../src/data/mock-account';
import { cancelBooking, getUserBookings, GetUserBookingsData } from '../src/dataconnect-generated';
import { loadCache, saveCache } from '../src/services/cache';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileSection'>;
type Section = RootStackParamList['ProfileSection']['section'];
type Booking = GetUserBookingsData['bookings'][number];
type SectionContent = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  rows: Row[];
};

type Row = {
  label: string;
  value: string | null | undefined;
  cancelBookingId?: string; // shows a Cancel button on this row
};

const confirmAsync = (title: string, message: string): Promise<boolean> => {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: 'Keep booking', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Cancel booking', style: 'destructive', onPress: () => resolve(true) },
    ])
  );
};

const notify = (title: string, message: string) =>
  Platform.OS === 'web' ? window.alert(`${title}\n\n${message}`) : Alert.alert(title, message);

// 'YYYY-MM-DD' for today in local time (same format as Data Connect Date)
const todayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// '2026-12-20' -> '20 Dec 2026' (T00:00:00 keeps it in local time, avoiding off-by-one)
const formatDate = (s: string) =>
  new Date(`${s}T00:00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const tripRows = (b: Booking, heading: string, cancellable = false): Row[] => [
  {
    label: heading,
    value: `${b.carId.model}${b.carId.year ? ` (${b.carId.year})` : ''}`,
    cancelBookingId: cancellable ? b.id : undefined,
  },
  { label: 'Dates', value: `${formatDate(b.startDate)} – ${formatDate(b.endDate)}` },
  { label: 'Pickup', value: b.carId.location },
];

export default function ProfileSectionScreen({ route, navigation }: Props) {
  const { user, initializing } = useAuth();
  const section = route.params.section;

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [tripsError, setTripsError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const handleCancel = async (bookingId: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    const ok = await confirmAsync(
      'Cancel booking?',
      booking
        ? `${booking.carId.model}, ${formatDate(booking.startDate)} – ${formatDate(booking.endDate)}`
        : 'This cannot be undone.'
    );
    if (!ok) return;

    setCancellingId(bookingId);
    try {
      const { data } = await cancelBooking({ bookingId });
      if (data.booking_deleteMany === 0) {
        notify('Not cancelled', 'This booking could not be found.');
        return;
      }
      const remaining = bookings.filter((b) => b.id !== bookingId);
      setBookings(remaining);
      if (user) saveCache(`bookings-${user.uid}`, remaining);
    } catch (e: any) {
      notify('Something went wrong', 'Could not cancel the booking. Please check your connection and try again.');
    } finally {
      setCancellingId(null);
    }
  };

  // Redirect only once Firebase has finished restoring the session
  useEffect(() => {
    if (!initializing && !user) navigation.replace('Login');
  }, [initializing, user, navigation]);

  // Load bookings only for the trips section (saved locally for offline use, NFR-K1)
  useEffect(() => {
    if (section !== 'trips' || !user) return;

    let cancelled = false;
    const cacheKey = `bookings-${user.uid}`;
    setLoadingTrips(true);
    setTripsError(null);

    getUserBookings()
      .then(({ data }) => {
        if (cancelled) return;
        setBookings(data.bookings);
        saveCache(cacheKey, data.bookings);
      })
      .catch(async () => {
        const cached = await loadCache<Booking[]>(cacheKey);
        if (cancelled) return;
        if (cached) {
          setBookings(cached);
        } else {
          setTripsError('No internet connection. Your trips will show when you are back online.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingTrips(false);
      });

    return () => {
      cancelled = true;
    };
  }, [section, user]);

  if (initializing || !user) {
    return <ActivityIndicator style={{ flex: 1 }} />;
  }

  // Split into upcoming (not yet ended) and past
  const today = todayString();
  const upcoming = bookings
    .filter((b) => b.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate)); // soonest first
  const past = bookings
    .filter((b) => b.endDate < today)
    .sort((a, b) => b.startDate.localeCompare(a.startDate)); // most recent first

  let tripsRowsList: Row[];
  if (loadingTrips) {
    tripsRowsList = [{ label: 'STATUS', value: 'Loading your trips…' }];
  } else if (tripsError) {
    tripsRowsList = [{ label: 'ERROR', value: tripsError }];
  } else if (bookings.length === 0) {
    tripsRowsList = [{ label: 'NO TRIPS YET', value: 'Your bookings will appear here.' }];
  } else {
    tripsRowsList = [
      ...upcoming.flatMap((b) => tripRows(b, 'UPCOMING TRIP', true)),
      ...past.flatMap((b) => tripRows(b, 'PAST TRIP')),
    ];
  }

  const sectionContent: Record<Section, SectionContent> = {
    trips: {
      title: 'My trips',
      subtitle: 'Your upcoming adventures and past journeys.',
      icon: 'calendar-outline',
      rows: tripsRowsList,
    },
    personal: {
      title: 'Personal information',
      subtitle: 'Your contact details and driving licence.',
      icon: 'person-outline',
      rows: [
        { label: 'FULL NAME', value: user.displayName },
        { label: 'EMAIL ADDRESS', value: user.email },
        { label: 'PHONE NUMBER', value: 'Not Available' },
        { label: 'HOME ADDRESS', value: 'Not Available' },
        { label: 'DRIVING LICENCE', value: 'Not Available' },
        { label: 'LICENCE STATUS', value: 'Not Available' },
      ],
    },
    payments: {
      title: 'Payment methods',
      subtitle: 'Payment details saved to your demo profile.',
      icon: 'card-outline',
      rows: [
        { label: 'DEFAULT CARD', value: `${MOCK_ACCOUNT.cardBrand} ending in ${MOCK_ACCOUNT.cardLastFour}` },
        { label: 'CARDHOLDER', value: user.displayName },
        { label: 'PAYMENT STATUS', value: 'Demo account · no real payments' },
      ],
    },
    privacy: {
      title: 'Notifications & privacy',
      subtitle: 'Your current demo preferences.',
      icon: 'lock-closed-outline',
      rows: [
        { label: 'NOTIFICATIONS', value: MOCK_ACCOUNT.notifications },
        { label: 'PROFILE PRIVACY', value: MOCK_ACCOUNT.privacy },
        { label: 'DATA & SECURITY', value: 'Your information is for this local demo only' },
      ],
    },
    help: {
      title: 'Help & support',
      subtitle: 'Helpful information for your next trip.',
      icon: 'help-circle-outline',
      rows: [
        { label: 'SUPPORT EMAIL', value: 'help@greenride.example' },
        { label: 'SUPPORT HOURS', value: 'Every day · 08:00–20:00' },
        { label: 'EMERGENCY ASSISTANCE', value: 'Roadside help is included with eligible rentals' },
      ],
    },
  };

  const content = sectionContent[section];

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.iconCircle}>
          <Ionicons name={content.icon} size={25} color="#315E4A" />
        </View>
        <Text style={styles.title}>{content.title}</Text>
        <Text style={styles.subtitle}>{content.subtitle}</Text>

        <View style={styles.infoCard}>
          {content.rows.map((row, index) => (
            <View
              key={`${row.label}-${index}`}
              style={[styles.infoRow, index === content.rows.length - 1 && styles.lastInfoRow]}
            >
              <View style={styles.rowHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>{row.label}</Text>
                  <Text style={styles.value}>{row.value ?? 'Not Available'}</Text>
                </View>

                {row.cancelBookingId && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Cancel booking for ${row.value}`}
                    disabled={cancellingId !== null}
                    onPress={() => handleCancel(row.cancelBookingId!)}
                    style={[styles.cancelButton, cancellingId !== null && { opacity: 0.5 }]}
                  >
                    {cancellingId === row.cancelBookingId ? (
                      <ActivityIndicator size="small" color="#B42318" />
                    ) : (
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    )}
                  </Pressable>
                )}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to profile"
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
          <Text style={styles.backButtonText}>Back to profile</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#F8F7F1',
    flex: 1,
  },
  header: {
    alignItems: 'center',
    height: 62,
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#203F36',
    fontSize: 17,
    fontWeight: '600',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 22,
  },
  iconCircle: {
    alignItems: 'center',
    backgroundColor: '#EDF1E9',
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    marginBottom: 14,
    width: 56,
  },
  title: {
    color: '#263A32',
    fontSize: 26,
  },
  subtitle: {
    color: '#7D8983',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DFE4DD',
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 20,
    paddingHorizontal: 15,
  },
  infoRow: {
    borderBottomColor: '#E1E5DE',
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 5,
    paddingVertical: 13,
  },
  lastInfoRow: {
    borderBottomWidth: 0,
  },
  label: {
    color: '#7D8983',
    fontSize: 10,
    letterSpacing: 0.6,
  },
  value: {
    color: '#34433D',
    fontSize: 14,
    lineHeight: 19,
  },
  footer: {
    backgroundColor: '#F8F7F1',
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: '#203F36',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 9,
    justifyContent: 'center',
    minHeight: 48,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cancelButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B42318',
    minWidth: 72,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#B42318',
    fontWeight: '600',
    fontSize: 13,
  },
});