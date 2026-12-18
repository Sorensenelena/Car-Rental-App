import BookingProgress from '@/components/booking-progress';
import BottomBar from '@/components/bottom-bar';
import { getCarImageSource } from '@/components/car-image-source';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { QueryFetchPolicy } from 'firebase/data-connect';
import { SafeAreaView } from 'react-native-safe-area-context';
import '../firebaseConfig';
import { useAuth } from '../src/AuthContext';
import { createBooking, getAvailableCars } from '../src/dataconnect-generated';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingPayment'>;

function formatShortDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return value;
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getRentalDays(startDate: string, endDate: string) {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const duration = Math.ceil((end.getTime() - start.getTime()) / 86400000);
  return Number.isFinite(duration) && duration > 0 ? duration : 1;
}

export default function BookingPaymentScreen({ route, navigation }: Props) {
  const { carId, model, year, color, pricePerDay, location, startDate, endDate } = route.params;
  const rentalDays = getRentalDays(startDate, endDate);
  const total = (pricePerDay ?? 0) * rentalDays;
  const [name, setName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [securityCode, setSecurityCode] = useState('');
  const [savingBooking, setSavingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const { user, initializing } = useAuth();

  const confirmBooking = async () => {
    setBookingError(null);
    if (initializing) {
      setBookingError('Authentication is still initializing. Please wait a moment.');
      return;
    }
    if (!user || user.isAnonymous) {
      navigation.navigate('Login');
      return;
    }

    setSavingBooking(true);
    try {
      const { data } = await getAvailableCars(
        { startDate, endDate },
        { fetchPolicy: QueryFetchPolicy.SERVER_ONLY }
      );
      if (!data.cars.some((car) => car.id === carId)) {
        setBookingError('This car is no longer available for your selected dates. Please choose another car.');
        return;
      }

      await createBooking({ carId, startDate, endDate });
      navigation.reset({
        index: 1,
        routes: [
          { name: 'Home' },
          { name: 'BookingConfirmed', params: route.params },
        ],
      });
    } catch (error) {
      console.error('Booking failed:', error);
      setBookingError(error instanceof Error ? error.message : 'Could not save your booking. Please try again.');
    } finally {
      setSavingBooking(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.heading}>
        <Text style={styles.headingTitle}>Secure checkout</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BookingProgress activeStep={2} />
          <Text style={styles.title}>Make it a plan.</Text>
          <Text style={styles.subtitle}>Your weekend is just one step away.</Text>

          {carId ? (
            <View style={styles.bookingCard}>
              <View style={styles.carRow}>
                <Image
                  source={getCarImageSource(model, carId)}
                  style={styles.carImage}
                  resizeMode="cover"
                />
                <View style={styles.carInfo}>
                  <Text style={styles.carName}>{model}</Text>
                  <Text style={styles.carSubtitle}>{year} · {color}</Text>
                  <View style={styles.carMetaRow}>
                    <Ionicons name="flash" size={12} color="#315E4A" />
                    <Text style={styles.carMeta}>Electric car</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.dateSummary}>
                {formatShortDate(startDate)} – {formatShortDate(endDate)}
                {location?.trim() ? ` · ${location.trim()}` : ''}
              </Text>
            </View>
          ) : (
            <View style={styles.bookingCard}>
              <Text style={styles.carName}>Booking summary unavailable</Text>
            </View>
          )}

          <View style={styles.paymentMethod}>
            <View style={styles.methodLabel}>
              <Ionicons name="checkmark-circle-outline" size={18} color="#315E4A" />
              <Text style={styles.methodText}>Credit or debit card</Text>
            </View>
            <Text style={styles.cardBrands}>VISA / MC</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Name on card</Text>
            <TextInput
              accessibilityLabel="Name on card"
              autoComplete="off"
              autoCapitalize="words"
              onChangeText={setName}
              style={styles.input}
              value={name}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Card number</Text>
            <View style={styles.inputWithIcon}>
              <TextInput
                accessibilityLabel="Card number"
                autoComplete="off"
                keyboardType="number-pad"
                onChangeText={setCardNumber}
                style={styles.inputText}
                value={cardNumber}
              />
              <Ionicons name="card-outline" size={18} color="#263A32" />
            </View>
          </View>

          <View style={styles.splitFields}>
            <View style={[styles.field, styles.splitField]}>
              <Text style={styles.fieldLabel}>Expiry date</Text>
              <TextInput
                accessibilityLabel="Expiry date"
                autoComplete="off"
                keyboardType="numbers-and-punctuation"
                onChangeText={setExpiry}
                style={styles.input}
                value={expiry}
              />
            </View>
            <View style={[styles.field, styles.splitField]}>
              <Text style={styles.fieldLabel}>Security code</Text>
              <View style={styles.inputWithIcon}>
                <TextInput
                  accessibilityLabel="Security code"
                  autoComplete="off"
                  keyboardType="number-pad"
                  onChangeText={setSecurityCode}
                  secureTextEntry
                  style={styles.inputText}
                  value={securityCode}
                />
                <Ionicons name="lock-closed-outline" size={18} color="#263A32" />
              </View>
            </View>
          </View>

          <View style={styles.saveCardRow}>
            <View style={styles.checkbox} />
            <Text style={styles.saveCardText}>Save this card for my next trip</Text>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Booking total · incl. VAT</Text>
            <Text style={styles.totalValue}>{total.toLocaleString('en-GB')} DKK</Text>
          </View>

          <Text style={styles.terms}>
            This demo saves your booking but does not process a payment.
          </Text>

          {bookingError && (
            <Text accessibilityRole="alert" style={styles.bookingError}>
              {bookingError}
            </Text>
          )}

          <Pressable
            accessibilityRole="button"
            disabled={savingBooking}
            onPress={confirmBooking}
            style={[styles.payButton, savingBooking && styles.payButtonDisabled]}
          >
            {savingBooking ? (
              <>
                <ActivityIndicator color="#FFFFFF" />
                <Text style={styles.payButtonText}>Saving booking…</Text>
              </>
            ) : (
              <Text style={styles.payButtonText}>Confirm booking</Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#F8F7F1',
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  heading: {
    alignItems: 'center',
    height: 62,
    justifyContent: 'center',
  },
  headingTitle: {
    color: '#203F36',
    fontSize: 17,
    fontWeight: '600',
  },
  content: {
    flexGrow: 1,
    paddingBottom: 14,
    paddingHorizontal: 24,
  },
  title: {
    color: '#263A32',
    fontSize: 27,
    fontWeight: '400',
    marginTop: 1,
  },
  subtitle: {
    color: '#7D8983',
    fontSize: 13,
    marginBottom: 13,
    marginTop: 4,
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DFE4DD',
    borderRadius: 17,
    borderWidth: 1,
    marginBottom: 11,
    padding: 11,
  },
  carRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  carImage: {
    backgroundColor: '#DDE2E2',
    borderRadius: 11,
    height: 72,
    width: 100,
  },
  carInfo: {
    flex: 1,
    gap: 4,
  },
  carName: {
    color: '#263A32',
    fontSize: 16,
    fontWeight: '600',
  },
  carSubtitle: {
    color: '#7D8983',
    fontSize: 12,
  },
  carMetaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  carMeta: {
    color: '#34433D',
    fontSize: 11,
  },
  dateSummary: {
    color: '#7D8983',
    fontSize: 11,
    marginTop: 9,
  },
  paymentMethod: {
    alignItems: 'center',
    backgroundColor: '#EDF1E9',
    borderColor: '#315E4A',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 11,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  methodLabel: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  methodText: {
    color: '#263A32',
    fontSize: 13,
    fontWeight: '600',
  },
  cardBrands: {
    color: '#263A32',
    fontSize: 9,
    fontWeight: '700',
  },
  field: {
    gap: 5,
    marginBottom: 9,
  },
  fieldLabel: {
    color: '#34433D',
    fontSize: 11,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DFE4DD',
    borderRadius: 12,
    borderWidth: 1,
    color: '#34433D',
    fontSize: 14,
    height: 44,
    paddingHorizontal: 13,
  },
  inputWithIcon: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#DFE4DD',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    height: 44,
    paddingHorizontal: 13,
  },
  inputText: {
    color: '#34433D',
    flex: 1,
    fontSize: 14,
    height: '100%',
    paddingVertical: 0,
  },
  splitFields: {
    flexDirection: 'row',
    gap: 12,
  },
  splitField: {
    flex: 1,
    minWidth: 0,
  },
  saveCardRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  checkbox: {
    backgroundColor: '#FFFFFF',
    borderColor: '#8D9992',
    borderRadius: 4,
    borderWidth: 1,
    height: 17,
    width: 17,
  },
  saveCardText: {
    color: '#7D8983',
    fontSize: 11,
  },
  totalRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalLabel: {
    color: '#34433D',
    fontSize: 15,
  },
  totalValue: {
    color: '#263A32',
    fontSize: 18,
    fontWeight: '700',
  },
  terms: {
    color: '#7D8983',
    fontSize: 10,
    lineHeight: 14,
    marginBottom: 10,
  },
  bookingError: {
    color: '#B42318',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
    textAlign: 'center',
  },
  payButton: {
    alignItems: 'center',
    backgroundColor: '#203F36',
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 52,
  },
  payButtonDisabled: {
    opacity: 0.7,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
});
