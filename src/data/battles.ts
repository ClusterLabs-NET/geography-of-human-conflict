export interface Battle {
  id: string; // IDNO
  name: string; // battleLabel
  year: number; // Extracted from pointInTime
  date: string; // pointInTime formatted
  location: {
    lat: number;
    lng: number;
    country: string; // We'll try to keep this if possible, or leave empty
  };
  war: string; // partOfLabel
  partOfLabel?: string; // Explicitly add if needed
  description: string; // Details
  wikipediaUrl: string;
}
