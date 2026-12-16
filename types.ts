import { Car_Key } from "@/dataconnect-generated";

export type RootStackParamList = {
  Home: undefined;
  Signup: undefined;
  Profile: undefined;
  Map: { location?: string; startDate?: string; endDate?: string } | undefined;
  SearchResults: { location: string; startDate: string; endDate: string };
  Booking_details: { carId: Car_Key; model: string; year: number | null | undefined; color: string | null | undefined; pricePerDay: number; startDate: string; endDate: string; location?: string };
  BookingSummary: { carId: Car_Key; model: string; year: number | null | undefined; color: string | null | undefined; pricePerDay: number; startDate: string; endDate: string; location?: string };
  BookingPayment: { carId: Car_Key; model: string; year: number | null | undefined; color: string | null | undefined; pricePerDay: number; startDate: string; endDate: string; location?: string };
  BookingConfirmed: { carId: Car_Key; model: string; year: number | null | undefined; color: string | null | undefined; pricePerDay: number; startDate: string; endDate: string; location?: string };
  ProfileSection: {
    section: 'trips' | 'personal' | 'payments' | 'privacy' | 'help';
  };
  Start: undefined;
  Login: undefined;
    // TODO: add the other screens here
};

export type Car = {
  id: number;
  model: string;
  year: number;
  color: string;
  pricePerDay: number;
};