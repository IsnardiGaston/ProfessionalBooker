// entities/Availability.ts
import { Entity } from "electrodb";
import { dbClient } from "../../../AWS/Client/Clients";
import { globalEnv } from "../../../utils/globalEnv";
const { TABLE_TURNOS } = globalEnv();

const isoYyyymm = (v: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const isoTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

export const Availability = new Entity(
  {
    model: { entity: "Availability", version: "1", service: "app" },
    attributes: {
      profId: { type: "string", required: true },
      yyyymm: { type: "string", required: true, validate: isoYyyymm }, // "2025-09"
      weekly: {
        type: "map",
        required: true,
        properties: {
          mon: {
            type: "list",
            items: { type: "map", properties: { from: { type: "string", validate: isoTime }, to: { type: "string", validate: isoTime } } },
          },
          tue: {
            type: "list",
            items: { type: "map", properties: { from: { type: "string", validate: isoTime }, to: { type: "string", validate: isoTime } } },
          },
          wed: {
            type: "list",
            items: { type: "map", properties: { from: { type: "string", validate: isoTime }, to: { type: "string", validate: isoTime } } },
          },
          thu: {
            type: "list",
            items: { type: "map", properties: { from: { type: "string", validate: isoTime }, to: { type: "string", validate: isoTime } } },
          },
          fri: {
            type: "list",
            items: { type: "map", properties: { from: { type: "string", validate: isoTime }, to: { type: "string", validate: isoTime } } },
          },
          sat: {
            type: "list",
            items: { type: "map", properties: { from: { type: "string", validate: isoTime }, to: { type: "string", validate: isoTime } } },
          },
          sun: {
            type: "list",
            items: { type: "map", properties: { from: { type: "string", validate: isoTime }, to: { type: "string", validate: isoTime } } },
          },
        },
      },
      exceptions: {
        type: "list",
        default: [],
        items: {
          type: "map",
          properties: {
            date: { type: "string", required: true, validate: (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) },
            closed: { type: "boolean" },
            ranges: {
              type: "list",
              items: {
                type: "map",
                properties: { from: { type: "string", validate: isoTime }, to: { type: "string", validate: isoTime } },
              },
            },
            reason: { type: "string" },
          },
        },
      },
      updatedAt: { type: "string", required: true, default: () => new Date().toISOString() },
    },
    indexes: {
      primary: {
        pk: { field: "PK", composite: ["profId"], template: "PROF#${profId}" },
        sk: { field: "SK", composite: ["yyyymm"], template: "AVAIL#${yyyymm}" },
      },
    },
  },
  { table: TABLE_TURNOS, client: dbClient }
);
