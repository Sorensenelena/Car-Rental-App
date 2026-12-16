import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface Booking_Key {
  id: UUIDString;
  __typename?: 'Booking_Key';
}

export interface CancelBookingData {
  booking_delete?: Booking_Key | null;
}

export interface CancelBookingVariables {
  bookingId: UUIDString;
}

export interface Car_Key {
  id: UUIDString;
  __typename?: 'Car_Key';
}

export interface CreateBookingData {
  booking_insert: Booking_Key;
}

export interface CreateBookingVariables {
  userId: UUIDString;
  carId: Car_Key;
  startDate: DateString;
  endDate: DateString;
}

export interface GetAvailableCarsData {
  cars: ({
    id: UUIDString;
    serial: number;
    model: string;
    year?: number | null;
    location?: string | null;
    pricePerDay: number;
    color?: string | null;
  } & Car_Key)[];
}

export interface GetAvailableCarsVariables {
  startDate: DateString;
  endDate: DateString;
}

export interface GetUserBookingsData {
  bookings: ({
    id: UUIDString;
    carId: {
      id: UUIDString;
      serial: number;
      model: string;
      year?: number | null;
      location?: string | null;
      pricePerDay: number;
      color?: string | null;
    } & Car_Key;
    startDate: DateString;
    endDate: DateString;
  } & Booking_Key)[];
}

export interface GetUserBookingsVariables {
  userId: UUIDString;
}

interface CreateBookingRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateBookingVariables): MutationRef<CreateBookingData, CreateBookingVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateBookingVariables): MutationRef<CreateBookingData, CreateBookingVariables>;
  operationName: string;
}
export const createBookingRef: CreateBookingRef;

export function createBooking(vars: CreateBookingVariables): MutationPromise<CreateBookingData, CreateBookingVariables>;
export function createBooking(dc: DataConnect, vars: CreateBookingVariables): MutationPromise<CreateBookingData, CreateBookingVariables>;

interface CancelBookingRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CancelBookingVariables): MutationRef<CancelBookingData, CancelBookingVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CancelBookingVariables): MutationRef<CancelBookingData, CancelBookingVariables>;
  operationName: string;
}
export const cancelBookingRef: CancelBookingRef;

export function cancelBooking(vars: CancelBookingVariables): MutationPromise<CancelBookingData, CancelBookingVariables>;
export function cancelBooking(dc: DataConnect, vars: CancelBookingVariables): MutationPromise<CancelBookingData, CancelBookingVariables>;

interface GetAvailableCarsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetAvailableCarsVariables): QueryRef<GetAvailableCarsData, GetAvailableCarsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetAvailableCarsVariables): QueryRef<GetAvailableCarsData, GetAvailableCarsVariables>;
  operationName: string;
}
export const getAvailableCarsRef: GetAvailableCarsRef;

export function getAvailableCars(vars: GetAvailableCarsVariables, options?: ExecuteQueryOptions): QueryPromise<GetAvailableCarsData, GetAvailableCarsVariables>;
export function getAvailableCars(dc: DataConnect, vars: GetAvailableCarsVariables, options?: ExecuteQueryOptions): QueryPromise<GetAvailableCarsData, GetAvailableCarsVariables>;

interface GetUserBookingsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetUserBookingsVariables): QueryRef<GetUserBookingsData, GetUserBookingsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetUserBookingsVariables): QueryRef<GetUserBookingsData, GetUserBookingsVariables>;
  operationName: string;
}
export const getUserBookingsRef: GetUserBookingsRef;

export function getUserBookings(vars: GetUserBookingsVariables, options?: ExecuteQueryOptions): QueryPromise<GetUserBookingsData, GetUserBookingsVariables>;
export function getUserBookings(dc: DataConnect, vars: GetUserBookingsVariables, options?: ExecuteQueryOptions): QueryPromise<GetUserBookingsData, GetUserBookingsVariables>;

