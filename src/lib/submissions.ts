import { promises as fs } from "fs";
import path from "path";

export interface Submission {
  id: string;
  name: string;
  phone: string;
  need: string;
  createdAt: string;
  handled?: boolean;
}

const DATA_PATH = path.join(process.cwd(), "data", "submissions.json");

export async function readSubmissions(): Promise<Submission[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeSubmissions(list: Submission[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, `${JSON.stringify(list, null, 2)}\n`, "utf-8");
}
