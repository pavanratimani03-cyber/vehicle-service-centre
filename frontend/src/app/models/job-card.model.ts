export type JobStatus = 'Open' | 'In Progress' | 'On Hold' | 'Completed' | 'Delivered';

export const JOB_STATUSES: JobStatus[] = [
  'Open',
  'In Progress',
  'On Hold',
  'Completed',
  'Delivered'
];

export interface JobCard {
  jobCardId?: number;
  jobCardNumber: string;
  bookingId: number;
  technicianId?: number | null;
  openedDate?: string;
  promisedDate: string;
  labourEstimate: number;
  jobStatus?: JobStatus;
  completionNotes?: string | null;
  bookingNumber?: string;
  complaint?: string;
  vehicleId?: number;
  registrationNumber?: string;
  vehicleLabel?: string;
  customerName?: string;
  customerPhone?: string;
  technicianName?: string;
  technicianCode?: string;
  technicianSkillArea?: string;
  overdue?: boolean;
  dueToday?: boolean;
  allowedNextStatuses?: JobStatus[];
}

export interface DashboardSummary {
  totalCustomers: number;
  totalVehicles: number;
  totalBookings: number;
  pendingBookings: number;
  totalJobCards: number;
  openJobs: number;
  inProgressJobs: number;
  onHoldJobs: number;
  completedJobs: number;
  deliveredJobs: number;
  overdueJobs: number;
  dueTodayJobs: number;
  availableTechnicians: number;
  totalTechnicians: number;
  activeLabourEstimateTotal: number;
  completedLabourEstimateTotal: number;
  jobsByStatus: Record<string, number>;
  promisedDateAlerts: JobCard[];
  recentJobCards: JobCard[];
}
