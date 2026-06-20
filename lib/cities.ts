/** Curated list of cities for sunrise/sunset & panchang calculations. */
export type City = { name: string; region: string; lat: number; lng: number };

export const CITIES: City[] = [
  { name: 'Ahmedabad', region: 'India', lat: 23.0225, lng: 72.5714 },
  { name: 'Mumbai', region: 'India', lat: 19.076, lng: 72.8777 },
  { name: 'New Delhi', region: 'India', lat: 28.6139, lng: 77.209 },
  { name: 'Bengaluru', region: 'India', lat: 12.9716, lng: 77.5946 },
  { name: 'Chennai', region: 'India', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', region: 'India', lat: 22.5726, lng: 88.3639 },
  { name: 'Hyderabad', region: 'India', lat: 17.385, lng: 78.4867 },
  { name: 'Pune', region: 'India', lat: 18.5204, lng: 73.8567 },
  { name: 'Jaipur', region: 'India', lat: 26.9124, lng: 75.7873 },
  { name: 'Surat', region: 'India', lat: 21.1702, lng: 72.8311 },
  { name: 'Varanasi', region: 'India', lat: 25.3176, lng: 82.9739 },
  { name: 'Ujjain', region: 'India', lat: 23.1765, lng: 75.7885 },
  { name: 'Haridwar', region: 'India', lat: 29.9457, lng: 78.1642 },
  { name: 'Tirupati', region: 'India', lat: 13.6288, lng: 79.4192 },
  { name: 'Puri', region: 'India', lat: 19.8135, lng: 85.8312 },
  { name: 'Dubai', region: 'UAE', lat: 25.2048, lng: 55.2708 },
  { name: 'Singapore', region: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'London', region: 'UK', lat: 51.5074, lng: -0.1278 },
  { name: 'New York', region: 'USA', lat: 40.7128, lng: -74.006 },
  { name: 'Toronto', region: 'Canada', lat: 43.6532, lng: -79.3832 },
  { name: 'Sydney', region: 'Australia', lat: -33.8688, lng: 151.2093 },
];

export const DEFAULT_CITY = CITIES[0];
