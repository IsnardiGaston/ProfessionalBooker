// entities/Slot.ts
import { Entity } from "electrodb";
import { dbClient } from "../../../AWS/Client/Clients";
import { globalEnv } from "../../../utils/globalEnv";
const { TABLE_TURNOS } = globalEnv();

const isoDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const isoTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const isStatus = (s: string) => ["FREE", "HELD", "BOOKED"].includes(s);

export const Slot = new Entity(
  {
    model: { entity: "Slot", version: "1", service: "app" },
    attributes: {
      profId: { type: "string", required: true },
      date: { type: "string", required: true, validate: isoDate },
      time: { type: "string", required: true, validate: isoTime },
      status: { type: "string", required: true, validate: isStatus, default: "FREE" },
      bookingId: { type: "string" },
      createdAt: { type: "string", required: true, default: () => new Date().toISOString() },
    },
    indexes: {
      primary: {
        pk: { field: "PK", composite: ["profId", "date"], template: "SLOT#${profId}#${date}" },
        sk: { field: "SK", composite: ["time"], template: "${time}" },
      },
      byProfDay: {
        index: "GSI2",
        pk: { field: "GSI2PK", composite: ["profId", "date"], template: "SLOTS#${profId}#${date}" },
        sk: { field: "GSI2SK", composite: ["time"], template: "${time}" },
      },
    },
  },
  { table: TABLE_TURNOS, client: dbClient }
);
