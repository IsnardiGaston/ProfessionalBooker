// entities/dialogState.entities.ts
import { Entity } from "electrodb";
import { dbClient } from "../../../AWS/Client/Clients";
import { globalEnv } from "../../../utils/globalEnv";
const { TABLE_TURNOS } = globalEnv();

// Validadoras simples
const isoDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const isoTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const isoDateTime = (v: string) => /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(v);
const phaseOk = (s: string) =>
  ["idle", "reserva:pendiente_fecha", "reserva:pendiente_hora", "reserva:confirmacion", "cancelacion:confirmacion"].includes(s);

export const DialogState = new Entity(
  {
    model: { entity: "DialogState", version: "1", service: "app" },
    attributes: {
      waId: { type: "string", required: true },
      sessionId: { type: "string", required: true },
      phase: { type: "string", required: true, validate: phaseOk }, // ej: "reserva:pendiente_fecha_hora"

      // 👇 IMPORTANT: map con properties
      captured: {
        type: "map",
        required: false,
        default: {},
        properties: {
          intent: { type: "string" }, // "reservar_turno" | "cancelar" | etc.
          date: { type: "string", validate: isoDate }, // "2025-09-09"
          time: { type: "string", validate: isoTime }, // "16:00"
          when: { type: "string", validate: isoDateTime }, // "2025-09-09T16:00"
          profId: { type: "string" },
          // por si guardás las opciones que ofreciste al usuario (p/ reusar)
          optionsOffered: { type: "list", items: { type: "string" } },
        },
      },

      ttl: { type: "number" }, // usá el TTL de la tabla apuntando a 'ttl'
      updatedAt: { type: "string", required: true, default: () => new Date().toISOString() },
    },
    indexes: {
      primary: {
        pk: { field: "PK", composite: ["waId"], template: "USER#${waId}" },
        sk: { field: "SK", composite: ["sessionId"], template: "DIALOG#${sessionId}" },
      },
    },
  },
  { table: TABLE_TURNOS, client: dbClient }
);
