
export enum Gender {
  Male = 'Male',
  Female = 'Female',
}

export enum PaymentMode {
  Cash = 'Cash',
  Online = 'Online',
}

export enum PaymentStatus {
  Paid = 'Paid',
  Unpaid = 'Unpaid',
}

export interface Member {
  id: string;
  name: string;
  phoneNumber: string;
  joiningDate: string; // ISO string date
  nextDueDate: string; // ISO string date
  paymentMode: PaymentMode;
  gender: Gender;
  monthlyFee: number;
  photoUrl: string; // base64 data URL
  lastPaymentPeriod: {
    start: string;
    end: string;
  } | null;
}

export interface Gym {
  ownerName: string;
  gymName: string;
  email?: string;
  phoneNumber: string;
  passwordHash: string;
  pricePerPerson: number;
  members: Member[];
}

export type Screen = 'AUTH' | 'DASHBOARD' | 'SETTINGS';
