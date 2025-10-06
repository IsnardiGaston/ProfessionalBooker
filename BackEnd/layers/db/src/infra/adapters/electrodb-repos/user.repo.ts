import { UserRepo } from "../../../Core/ports/repositories";
import { User } from "../../../Core/domain/entities";
import { User as EUser } from "../../dynamo/entities/user.entities"; // tu ElectroDB

export class UserRepoDdb implements UserRepo {
  async get(waId: string): Promise<User | null> {
    const r = await EUser.get({ waId }).go();
    const d = r.data;
    return d ? new User(d.waId, d.name, d.createdAt) : null;
  }
  async put(u: User): Promise<void> {
    await EUser.put({ waId: u.waId, name: u.name, createdAt: u.createdAt }).go();
  }
}
