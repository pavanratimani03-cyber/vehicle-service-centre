export type FuelType = 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'CNG';

export const FUEL_TYPES: FuelType[] = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];

export interface Vehicle {
  vehicleId?: number;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  fuelType: FuelType;
  customerId: number;
  odometerReading: number;
  customerName?: string;
  customerCode?: string;
}
