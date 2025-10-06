import { Booking, DialogState, MonthlyAvailability, Professional, Slot, User } from "../domain/entities";
import { ISODate, ISODateTime } from "../domain/value-objects";

export interface UserRepo {
  get (waId: string): Promise<User | null>;
  put (user: User): Promise<void>;
}

export interface ProfessionalRepo {
  get (id: string): Promise<Professional | null>;
  put (prof: Professional): Promise<void>;
  update (
    id: string,
    patch: {
      name?: string;
      specialties?: string[]; // 👈 ahora array
      slotMinutes?: 15 | 20 | 30 | 45 | 60;
      active?: boolean;
      phone?: string;
      email?: string;
    }
  ): Promise<Professional>;
  delete (id: string): Promise<void>;

  /** Devuelve profesionales por una especialidad (usa junction GSI3) */
  listBySpecialty (
    specialty: string,
    opts?: { activeOnly?: boolean; limit?: number; nextToken?: string }
  ): Promise<{ items: Professional[]; nextToken?: string }>;
}

export interface AvailabilityRepo {
  get (profId: string, yyyymm: string): Promise<MonthlyAvailability | null>;
  put (av: MonthlyAvailability): Promise<void>;
}

export interface SlotRepo {
  listByDay (profId: string, date: ISODate): Promise<Slot[]>;
  putMany (slots: Slot[]): Promise<void>;
  hold (profId: string, date: ISODate, time: string, bookingId: string, ttlEpoch: number): Promise<boolean>;
  confirm (profId: string, date: ISODate, time: string, bookingId: string): Promise<boolean>;
  free (profId: string, date: ISODate, time: string): Promise<void>;
}

export interface BookingRepo {
  put (b: Booking): Promise<void>;
  updateStatus (
    profId: string,
    yyyymm: `${number}-${number}`,
    when: ISODateTime,
    bookingId: string,
    status: Booking["status"]
  ): Promise<void>;
  listByUser (waId: string): Promise<Booking[]>;
  getByWhen (profId: string, when: ISODateTime): Promise<Booking | null>;
}

export interface DialogRepo {
  get (waId: string, sessionId: string): Promise<DialogState | null>;
  put (state: DialogState): Promise<void>;
  delete (waId: string, sessionId: string): Promise<void>;
}

export interface SpecialtyRepo {
  list (): Promise<string[]>;
  upsert (name: string): Promise<void>;
  remove (name: string): Promise<void>;
}
