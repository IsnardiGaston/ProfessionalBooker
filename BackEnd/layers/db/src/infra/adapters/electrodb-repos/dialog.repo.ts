import { DialogState } from "../../../Core/domain/entities";
import { DialogRepo } from "../../../Core/ports/repositories";
import { DialogState as EDialog } from "../../dynamo/entities/dialogState.entities"; // tu ElectroDB

export class DialogRepoDdb implements DialogRepo {
  async get(waId: string, sessionId: string): Promise<DialogState | null> {
    const r = await EDialog.get({ waId, sessionId }).go();
    const d = r.data;
    return d ? new DialogState(d.waId, d.sessionId, d.phase as any, d.captured, d.ttl, d.updatedAt) : null;
  }
  async put(s: DialogState): Promise<void> {
    await EDialog.put({
      waId: s.waId,
      sessionId: s.sessionId,
      phase: s.phase,
      captured: s.captured,
      ttl: s.ttl,
      updatedAt: s.updatedAt,
    }).go();
  }
  async delete(waId: string, sessionId: string): Promise<void> {
    await EDialog.delete({ waId, sessionId }).go();
  }
}
