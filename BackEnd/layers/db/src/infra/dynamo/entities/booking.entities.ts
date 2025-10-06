import { Entity } from "electrodb";
import { dbClient } from "../../../AWS/Client/Clients";
import { globalEnv } from "../../../utils/globalEnv";
const { TABLE_TURNOS } = globalEnv();

const isoYyyymm = (v: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const isoDateTime = (v: string) => /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(v);
const bookingState = (s: string) => ["HELD", "CONFIRMED", "CANCELED"].includes(s);

export const Booking = new Entity(
  {
    model: { entity: "Booking", version: "1", service: "app" },
    attributes: {
      profId: { type: "string", required: true },
      yyyymm: { type: "string", required: true, validate: isoYyyymm }, // "2025-09"
      when: { type: "string", required: true, validate: isoDateTime }, // "2025-09-09T16:00"
      bookingId: { type: "string", required: true },
      userWa: { type: "string", required: true },
      status: { type: "string", required: true, validate: bookingState }, // HELD | CONFIRMED | CANCELED
      durationMin: { type: "number" },
      ttl: { type: "number" },

      // ← Derivado de "when" correctamente:
      // si sólo querés igualarlo a when:
      startAt: { type: "string", required: true, watch: ["when"], set: (data: any) => data.when },

      // si realmente necesitaras parsear algo de when, podés hacerlo acá:
      // startAt: { type: "string", required: true, watch: ["when"], set: (data:any) => data.when.split("T")[0] + "T" + data.when.split("T")[1] },

      createdAt: { type: "string", required: true, default: () => new Date().toISOString() },
      updatedAt: { type: "string", required: true, default: () => new Date().toISOString() },
    },
    indexes: {
      primary: {
        pk: { field: "PK", composite: ["profId", "yyyymm"], template: "RES#${profId}#${yyyymm}" },
        sk: { field: "SK", composite: ["when", "bookingId"], template: "${when}#${bookingId}" },
      },
      byUser: {
        index: "GSI1",
        pk: { field: "GSI1PK", composite: ["userWa"], template: "USER#${userWa}" },
        sk: { field: "GSI1SK", composite: ["when", "bookingId"], template: "${when}#${bookingId}" },
      },
    },
  },
  { table: TABLE_TURNOS, client: dbClient }
);
