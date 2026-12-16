import { promises as fs } from "fs";
import path from "path";
import { Car } from "./types";

const dataFile = path.join(process.cwd(), "data", "cars.json");

export async function getCars(): Promise<Car[]> {
  try {
    const raw = await fs.readFile(dataFile, "utf-8");
    const cars = JSON.parse(raw) as Car[];
    return cars.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  } catch {
    return [];
  }
}

export async function getCarById(id: string): Promise<Car | undefined> {
  const cars = await getCars();
  return cars.find((c) => c.id === id);
}

export async function saveCars(cars: Car[]): Promise<void> {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(cars, null, 2), "utf-8");
}