type BookingParams = {
  carId: string;
  model: string;
  year?: number | null;
  color?: string | null;
  pricePerDay: number;
  startDate: string;
  endDate: string;
  location?: string;
};

export type RootStackParamList = {
  Home: undefined;
  Signup: undefined;
  Profile: undefined;
  Map: { location?: string; startDate?: string; endDate?: string } | undefined;
  SearchResults: { location: string; startDate: string; endDate: string };
  Booking_details: BookingParams;
  BookingSummary: BookingParams;
  BookingPayment: BookingParams;
  BookingConfirmed: BookingParams;
  ProfileSection: {
    section: 'trips' | 'personal' | 'payments' | 'privacy' | 'help';
  };
  Start: undefined;
  Login: undefined;
};

export type Car = {
  id: number;
  model: string;
  year: number;
  color: string;
  pricePerDay: number;
};