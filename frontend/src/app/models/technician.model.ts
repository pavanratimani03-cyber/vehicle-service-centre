export type AvailabilityStatus = 'Available' | 'Busy' | 'On Leave' | 'Inactive';

export const AVAILABILITY_STATUSES: AvailabilityStatus[] = [
  'Available',
  'Busy',
  'On Leave',
  'Inactive'
];

export interface Technician {
  technicianId?: number;
  technicianCode: string;
  fullName: string;
  skillArea: string;
  phone: string;
  availabilityStatus: AvailabilityStatus;
  activeJobCount?: number;
}
