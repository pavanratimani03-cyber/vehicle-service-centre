export type BookingStatus = 'Scheduled' | 'Confirmed' | 'In Service' | 'Completed' | 'Cancelled';

export const BOOKING_STATUSES: BookingStatus[] = [
  'Scheduled',
  'Confirmed',
  'In Service',
  'Completed',
  'Cancelled'
];

export interface ServiceBooking {
  bookingId?: number;
  bookingNumber: string;
  vehicleId: number;
  bookingDate?: string;
  preferredDate: string;
  complaint: string;
  bookingStatus?: BookingStatus;
  registrationNumber?: string;
  vehicleLabel?: string;
  customerName?: string;
  jobCardId?: number;
  jobCardNumber?: string;
}
