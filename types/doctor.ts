export interface DoctorGradient {
  base: string;
  primaryGlow: string;
  secondaryGlow: string;
  ringColor: string;
}

export interface Doctor {
  id: string;
  name: string;
  initials: string;
  specialization: string;
  experienceYears: number;
  experienceLabel: string;
  clinic: string;
  city: string;
  quote: string;
  availableNow: boolean;
  nearestSlot: string;
  rating: number;
  consultationsCount: number;
  baseLikes: number;
  slots: [string, string, string];
  gradient: DoctorGradient;
  shapeVariant: number;
}

export interface ConsultationBooking {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  doctorInitials: string;
  timeLabel: string;
  concern: string;
  createdAt: string;
}
