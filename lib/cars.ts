import { Car } from "./types";
import { getSupabaseAdmin } from "./supabase";

type CarRow = {
  id: string;
  title: string;
  year: number;
  price: number;
  fuel: string;
  transmission: string;
  mileage: number;
  note: string | null;
  location: string | null;
  status: string;
  images: string[] | null;
  created_at: string;
};

function mapCar(row: CarRow): Car {
  return {
    id: row.id,
    title: row.title,
    year: Number(row.year),
    price: Number(row.price),
    fuel: row.fuel as Car["fuel"],
    transmission: row.transmission as Car["transmission"],
    mileage: Number(row.mileage),
    note: row.note || "",
    location: row.location || "مراكش",
    status: row.status === "sold" ? "sold" : "available",
    images: Array.isArray(row.images) ? row.images : [],
    createdAt: row.created_at,
  };
}

export async function getCars(): Promise<Car[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("cars")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase getCars error:", error.message);
    throw new Error(`Failed to load cars: ${error.message}`);
  }

  return ((data || []) as CarRow[]).map(mapCar);
}

export async function getCarById(id: string): Promise<Car | undefined> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("cars")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Supabase getCarById error:", error.message);
    throw new Error(`Failed to load car: ${error.message}`);
  }
  if (!data) return undefined;

  return mapCar(data as CarRow);
}
