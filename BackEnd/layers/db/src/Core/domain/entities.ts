import { ISODate, ISODateTime, ISOTime, TimeRange, TZ } from "./value-objects";

export class User {
  constructor(public readonly waId: string, public name?: string, public createdAt = new Date().toISOString()) {}
}

// /src/core/domain/entities.ts
export class Professional {
  constructor(
    public readonly id: string,
    public name: string,
    public specialties: string[], // 👈 múltiple
    public slotMinutes: 15 | 20 | 30 | 45 | 60,
    public active: boolean = true
  ) {}
}

export type WeeklyMap = Record<"mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun", TimeRange[]>;
export type AvailabilityException = { date: ISODate; closed?: boolean; ranges?: TimeRange[]; reason?: string };

export class MonthlyAvailability {
  constructor(
    public readonly profId: string,
    public readonly yyyymm: `${number}-${number}`, // "2025-09"
    public weekly: WeeklyMap,
    public exceptions: AvailabilityException[] = [],
    public updatedAt: string = new Date().toISOString()
  ) {}
}

export type SlotStatus = "FREE" | "HELD" | "BOOKED";
export class Slot {
  constructor(
    public readonly profId: string,
    public readonly date: ISODate,
    public readonly time: ISOTime,
    public status: SlotStatus = "FREE",
    public bookingId?: string
  ) {}
}

export type BookingStatus = "HELD" | "CONFIRMED" | "CANCELED";
export class Booking {
  constructor(
    public readonly bookingId: string,
    public readonly profId: string,
    public readonly when: ISODateTime,
    public readonly yyyymm: `${number}-${number}`,
    public readonly userWa: string,
    public status: BookingStatus,
    public durationMin: number,
    public ttl?: number,
    public createdAt: string = new Date().toISOString(),
    public updatedAt: string = new Date().toISOString()
  ) {}
}

export type DialogPhase =
  | "idle"
  | "reserva:pendiente_fecha"
  | "reserva:pendiente_hora"
  | "reserva:confirmacion"
  | "cancelacion:confirmacion";

export class DialogState {
  constructor(
    public readonly waId: string,
    public readonly sessionId: string,
    public phase: DialogPhase,
    public captured: Record<string, unknown> = {},
    public ttl?: number,
    public updatedAt: string = new Date().toISOString()
  ) {}
}
