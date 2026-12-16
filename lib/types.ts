export type CarStatus = "available" | "sold";
export type FuelType = "بنزين" | "ديزل" | "هايبرد";
export type TransmissionType = "أوتوماتيك" | "يدوي";

export interface Car {
  id: string;
  title: string;
  year: number;
  price: number;
  fuel: FuelType;
  transmission: TransmissionType;
  mileage: number;
  note: string;
  location?: string;
  status: CarStatus;
  images: string[];
  createdAt: string;
}

export const FUEL_OPTIONS: FuelType[] = ["بنزين", "ديزل", "هايبرد"];
export const TRANSMISSION_OPTIONS: TransmissionType[] = ["أوتوماتيك", "يدوي"];
