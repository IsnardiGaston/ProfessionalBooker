// Tipos “fuertes” reutilizables
export type ISODate = `${number}-${number}-${number}`; // "2025-09-09"
export type ISOTime = `${number}:${number}`; // "16:00"
export type ISODateTime = `${ISODate}T${ISOTime}`; // "2025-09-09T16:00"
export type TZ = "America/Argentina/Buenos_Aires";

export const isISODate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
export const isISOTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
export const isISODateTime = (v: string) => /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(v);

export class Phone {
  constructor(public readonly e164: string) {
    if (!/^\d{8,15}$/.test(e164)) throw new Error("Phone debe ser E.164 sin '+', ej 54911...");
  }
}

export class TimeRange {
  constructor(public readonly from: ISOTime, public readonly to: ISOTime) {
    if (!isISOTime(from) || !isISOTime(to) || from >= to) throw new Error("TimeRange inválido");
  }
}

export const addMinutes = (time: ISOTime, minutes: number): ISOTime => {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${hh.toString().padStart(2, "0")}:${mm.toString().padStart(2, "0")}` as ISOTime;
};

export const isoYyyymm = (v: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
export const isoTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
