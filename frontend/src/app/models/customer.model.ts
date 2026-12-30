export interface Customer {
  customerId?: number;
  customerCode: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  vehicleCount?: number;
}
