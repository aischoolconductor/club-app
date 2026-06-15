import type { User } from "../db/schema";

export interface Context {
  user: User | null;
  db: import("../db").Database;
}
