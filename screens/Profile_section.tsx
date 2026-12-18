import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { QueryFetchPolicy } from 'firebase/data-connect';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../src/AuthContext';
import { MOCK_ACCOUNT } from '../src/data/mock-account';
import {
  BookingStatus,
  cancelBooking,
  getUserBookings,
  GetUserBookingsData,
} from '../src/dataconnect-generated';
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
};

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

export default function ProfileSectionScreen({ route, navigation }: Props) {
  const { user, initializing } = useAuth();
  const section = route.params.section;

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [tripsError, setTripsError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const openCancelConfirmation = (bookingId: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) {
      setCancelError('This booking could not be found in your trips. Refresh and try again.');
      return;
    }

    setCancelError(null);
    setBookingToCancel(booking);
  };

  const confirmCancellation = async () => {
    if (!bookingToCancel) return;

    setCancellingId(bookingToCancel.id);
    setCancelError(null);
    try {
      const { data } = await cancelBooking({ bookingId: bookingToCancel.id });
      if (!data.booking_delete) {
        setCancelError('This booking could not be found. It may already have been cancelled.');
        return;
      }

      const releasedBooking = bookingToCancel;
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === releasedBooking.id
            ? { ...booking, status: BookingStatus.cancelled }
            : booking
        )
      );
      setBookingToCancel(null);
      navigation.navigate('SearchResults', {
        location: releasedBooking.carId.location ?? '',
        startDate: releasedBooking.startDate,
        endDate: releasedBooking.endDate,
      });
    } catch (error) {
      setCancelError(
        error instanceof Error ? error.message : 'Could not cancel the booking. Please try again.'
      );
    } finally {
      setCancellingId(null);
    }
  };


  // Redirect only once Firebase has finished restoring the session
  useEffect(() => {
    if (!initializing && !user) navigation.replace('Login');
  }, [initializing, user, navigation]);

  useFocusEffect(
    useCallback(() => {
      if (section !== 'trips' || !user) return;

      let active = true;
      setLoadingTrips(true);
      setTripsError(null);

      getUserBookings({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY })
        .then(({ data }) => {
          if (active) setBookings(data.bookings);
        })
        .catch((error) => {
          if (active) setTripsError(error.message);
        })
        .finally(() => {
          if (active) setLoadingTrips(false);
        });

      return () => {
        active = false;
      };
    }, [section, user])
  );

  if (initializing || !user) {
    return <ActivityIndicator style={{ flex: 1 }} />;
  }

  // Split into upcoming (not yet ended) and past
  const today = todayString();
  const upcoming = bookings
    .filter((b) =>
      b.status !== BookingStatus.cancelled
      && b.status !== BookingStatus.rejected
      && b.endDate >= today
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate)); // soonest first
  const past = bookings
    .filter((b) =>
      b.status !== BookingStatus.cancelled
      && b.status !== BookingStatus.rejected
      && b.endDate < today
    )
    .sort((a, b) => b.startDate.localeCompare(a.startDate)); // most recent first
  const cancelled = bookings
    .filter((b) => b.status === BookingStatus.cancelled)
    .sort((a, b) => b.startDate.localeCompare(a.startDate));
  const rejected = bookings
    .filter((b) => b.status === BookingStatus.rejected)
    .sort((a, b) => b.startDate.localeCompare(a.startDate));

  const sectionContent: Record<Section, SectionContent> = {
    trips: {
      title: 'My trips',
      subtitle: 'Your upcoming adventures and past journeys.',
      icon: 'calendar-outline',
      rows: [],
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
  const renderTripCard = (booking: Booking, heading: string, cancellable: boolean) => (
    <View key={booking.id} style={styles.tripCard}>
      <View style={styles.tripCardHeader}>
        <View style={styles.tripTitleGroup}>
          <Text style={styles.tripType}>{heading}</Text>
          <Text style={styles.tripModel}>
            {booking.carId.model}{booking.carId.year ? ` (${booking.carId.year})` : ''}
          </Text>
        </View>
        {cancellable && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Cancel booking for ${booking.carId.model}`}
            disabled={cancellingId !== null}
            onPress={() => openCancelConfirmation(booking.id)}
            style={[styles.cancelButton, cancellingId !== null && styles.cancelButtonDisabled]}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.tripDetail}>
        <Text style={styles.tripDetailLabel}>DATES</Text>
        <Text style={styles.tripDetailValue}>
          {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
        </Text>
      </View>
      <View style={styles.tripDetail}>
        <Text style={styles.tripDetailLabel}>PICKUP</Text>
        <Text style={styles.tripDetailValue}>{booking.carId.location ?? 'Not available'}</Text>
      </View>
    </View>
  );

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

        {section === 'trips' ? (
          <View style={styles.tripList}>
            {cancelError && !bookingToCancel && (
              <Text accessibilityRole="alert" style={styles.tripError}>{cancelError}</Text>
            )}
            {loadingTrips ? (
              <View style={styles.tripStateCard}>
                <ActivityIndicator color="#315E4A" />
                <Text style={styles.tripStateText}>Loading your trips…</Text>
              </View>
            ) : tripsError ? (
              <View style={styles.tripStateCard}>
                <Text accessibilityRole="alert" style={styles.tripError}>{tripsError}</Text>
              </View>
            ) : bookings.length === 0 ? (
              <View style={styles.tripStateCard}>
                <Text style={styles.tripStateText}>Your bookings will appear here.</Text>
              </View>
            ) : (
              <>
                {upcoming.map((booking) => renderTripCard(booking, 'UPCOMING TRIP', true))}
                {past.map((booking) => renderTripCard(booking, 'PAST TRIP', false))}
                {cancelled.map((booking) => renderTripCard(booking, 'CANCELLED TRIP', false))}
                {rejected.map((booking) => renderTripCard(booking, 'REJECTED TRIP', false))}
              </>
            )}
          </View>
        ) : (
          <View style={styles.infoCard}>
            {content.rows.map((row, index) => (
              <View
                key={`${row.label}-${index}`}
                style={[styles.infoRow, index === content.rows.length - 1 && styles.lastInfoRow]}
              >
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.value}>{row.value ?? 'Not Available'}</Text>
              </View>
            ))}
          </View>
        )}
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

      <Modal
        transparent
        visible={bookingToCancel !== null}
        animationType="fade"
        onRequestClose={() => {
          if (cancellingId === null) {
            setBookingToCancel(null);
            setCancelError(null);
          }
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Cancel booking?</Text>
            {bookingToCancel && (
              <Text style={styles.modalMessage}>
                {bookingToCancel.carId.model} · {formatDate(bookingToCancel.startDate)} –{' '}
                {formatDate(bookingToCancel.endDate)}
              </Text>
            )}
            <Text style={styles.modalHint}>The car will be released for these dates.</Text>
            {cancelError && (
              <Text accessibilityRole="alert" style={styles.modalError}>{cancelError}</Text>
            )}
            <View style={styles.modalActions}>
              <Pressable
                accessibilityRole="button"
                disabled={cancellingId !== null}
                onPress={() => {
                  setBookingToCancel(null);
                  setCancelError(null);
                }}
                style={[styles.modalButton, styles.modalKeepButton, cancellingId !== null && styles.cancelButtonDisabled]}
              >
                <Text style={styles.modalKeepText}>Keep booking</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={cancellingId !== null}
                onPress={confirmCancellation}
                style={[styles.modalButton, styles.modalConfirmButton, cancellingId !== null && styles.cancelButtonDisabled]}
              >
                {cancellingId !== null ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalConfirmText}>Cancel booking</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 18,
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
  tripList: {
    gap: 12,
    marginTop: 20,
  },
  tripCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DFE4DD',
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  tripCardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  tripTitleGroup: {
    flex: 1,
  },
  tripType: {
    color: '#7D8983',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  tripModel: {
    color: '#263A32',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  tripDetail: {
    borderTopColor: '#E1E5DE',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 13,
    paddingTop: 11,
  },
  tripDetailLabel: {
    color: '#7D8983',
    fontSize: 10,
    letterSpacing: 0.6,
  },
  tripDetailValue: {
    color: '#34433D',
    fontSize: 14,
    lineHeight: 19,
    marginTop: 3,
  },
  tripStateCard: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#DFE4DD',
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    padding: 20,
  },
  tripStateText: {
    color: '#7D8983',
    fontSize: 14,
    textAlign: 'center',
  },
  tripError: {
    color: '#B42318',
    fontSize: 13,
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
  cancelButton: {
    alignItems: 'center',
    borderColor: '#B42318',
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 72,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cancelButtonDisabled: {
    opacity: 0.5,
  },
  cancelButtonText: {
    color: '#B42318',
    fontSize: 13,
    fontWeight: '600',
  },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    maxWidth: 360,
    padding: 22,
    width: '100%',
  },
  modalTitle: {
    color: '#203F36',
    fontSize: 18,
    fontWeight: '600',
  },
  modalMessage: {
    color: '#34433D',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 10,
  },
  modalHint: {
    color: '#7D8983',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  modalError: {
    color: '#B42318',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  modalButton: {
    alignItems: 'center',
    borderRadius: 10,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 8,
  },
  modalKeepButton: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DFE4DD',
    borderWidth: 1,
  },
  modalConfirmButton: {
    backgroundColor: '#B42318',
  },
  modalKeepText: {
    color: '#34433D',
    fontSize: 13,
    fontWeight: '600',
  },
  modalConfirmText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
