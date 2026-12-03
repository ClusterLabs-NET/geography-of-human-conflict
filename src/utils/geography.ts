export const getContinent = (lat: number, lng: number): string => {
  if (lat < -60) return 'Antarctica';
  
  // Americas
  if (lng < -25) {
    if (lat > 15) return 'North America';
    if (lat > 5 && lng < -73) return 'North America';
    return 'South America';
  }
  
  // Europe
  if (lat >= 36 && lng >= -25 && lng <= 45) {
    if (lat < 41 && lng > 27) return 'Asia'; // Turkey/Middle East
    return 'Europe';
  }
  
  // Africa
  if (lat < 36 && lat > -35 && lng >= -20 && lng <= 50) {
    if (lat > 12 && lng > 34) return 'Asia'; // Middle East
    return 'Africa';
  }
  
  // Asia
  if (lat >= -10 && lng > 25) {
    if (lat < 10 && lng > 110) return 'Oceania';
    return 'Asia';
  }
  
  // Oceania
  if (lat < -10 && lng > 110) return 'Oceania';
  
  return 'Unknown';
};

export const getModernCountryCode = (lat: number, lng: number): { code: string; name: string } => {
  // Europe
  if (lat > 42 && lat < 51 && lng > -5 && lng < 8) return { code: 'fr', name: 'France' };
  if (lat > 47 && lat < 55 && lng > 6 && lng < 15) return { code: 'de', name: 'Germany' };
  if (lat > 50 && lat < 60 && lng > -10 && lng < 2) return { code: 'gb', name: 'United Kingdom' };
  if (lat > 36 && lat < 47 && lng > 6 && lng < 19) return { code: 'it', name: 'Italy' };
  if (lat > 36 && lat < 44 && lng > -10 && lng < 4) return { code: 'es', name: 'Spain' };
  if (lat > 52 && lat < 55 && lng > 14 && lng < 24) return { code: 'pl', name: 'Poland' };
  if (lat > 48 && lat < 55 && lng > 22 && lng < 40) return { code: 'ua', name: 'Ukraine' };
  if (lat > 44 && lat < 60 && lng > 30 && lng < 60) return { code: 'ru', name: 'Russia' };
  if (lat > 34 && lat < 42 && lng > 19 && lng < 28) return { code: 'gr', name: 'Greece' };
  if (lat > 41 && lat < 44 && lng > 22 && lng < 29) return { code: 'bg', name: 'Bulgaria' };
  if (lat > 42 && lat < 48 && lng > 18 && lng < 23) return { code: 'ro', name: 'Romania' };
  if (lat > 45 && lat < 49 && lng > 16 && lng < 23) return { code: 'hu', name: 'Hungary' };
  if (lat > 48 && lat < 51 && lng > 12 && lng < 19) return { code: 'cz', name: 'Czechia' };
  if (lat > 46 && lat < 49 && lng > 9 && lng < 17) return { code: 'at', name: 'Austria' };
  if (lat > 45 && lat < 48 && lng > 5 && lng < 11) return { code: 'ch', name: 'Switzerland' };
  if (lat > 50 && lat < 54 && lng > 3 && lng < 7) return { code: 'be', name: 'Belgium' };
  if (lat > 51 && lat < 54 && lng > 3 && lng < 8) return { code: 'nl', name: 'Netherlands' };
  if (lat > 54 && lat < 58 && lng > 8 && lng < 13) return { code: 'dk', name: 'Denmark' };
  if (lat > 57 && lat < 71 && lng > 4 && lng < 32) return { code: 'no', name: 'Norway' };
  if (lat > 55 && lat < 69 && lng > 11 && lng < 24) return { code: 'se', name: 'Sweden' };
  if (lat > 59 && lat < 70 && lng > 20 && lng < 32) return { code: 'fi', name: 'Finland' };
  
  // Middle East & North Africa
  if (lat > 32 && lat < 37 && lng > 35 && lng < 42) return { code: 'sy', name: 'Syria' };
  if (lat > 29 && lat < 37 && lng > 38 && lng < 48) return { code: 'iq', name: 'Iraq' };
  if (lat > 36 && lat < 42 && lng > 26 && lng < 45) return { code: 'tr', name: 'Turkey' };
  if (lat > 31 && lat < 33 && lng > 34 && lng < 36) return { code: 'ps', name: 'Palestine' };
  if (lat > 33 && lat < 35 && lng > 35 && lng < 37) return { code: 'lb', name: 'Lebanon' };
  if (lat > 29 && lat < 33 && lng > 35 && lng < 39) return { code: 'jo', name: 'Jordan' };
  if (lat > 22 && lat < 32 && lng > 25 && lng < 35) return { code: 'eg', name: 'Egypt' };
  if (lat > 30 && lat < 37 && lng > -10 && lng < 10) return { code: 'dz', name: 'Algeria' };
  if (lat > 30 && lat < 36 && lng > 7 && lng < 12) return { code: 'tn', name: 'Tunisia' };
  if (lat > 27 && lat < 36 && lng > -13 && lng < -1) return { code: 'ma', name: 'Morocco' };
  if (lat > 20 && lat < 33 && lng > 10 && lng < 25) return { code: 'ly', name: 'Libya' };
  if (lat > 25 && lat < 40 && lng > 44 && lng < 63) return { code: 'ir', name: 'Iran' };
  if (lat > 15 && lat < 32 && lng > 34 && lng < 56) return { code: 'sa', name: 'Saudi Arabia' };
  if (lat > 12 && lat < 19 && lng > 42 && lng < 54) return { code: 'ye', name: 'Yemen' };
  if (lat > 29 && lat < 39 && lng > 60 && lng < 75) return { code: 'af', name: 'Afghanistan' };

  // Asia
  if (lat > 18 && lat < 54 && lng > 73 && lng < 135) return { code: 'cn', name: 'China' };
  if (lat > 30 && lat < 46 && lng > 128 && lng < 146) return { code: 'jp', name: 'Japan' };
  if (lat > 6 && lat < 36 && lng > 68 && lng < 98) return { code: 'in', name: 'India' };
  if (lat > 33 && lat < 39 && lng > 124 && lng < 131) return { code: 'kr', name: 'South Korea' };
  if (lat > 37 && lat < 43 && lng > 124 && lng < 131) return { code: 'kp', name: 'North Korea' };
  if (lat > 8 && lat < 24 && lng > 102 && lng < 110) return { code: 'vn', name: 'Vietnam' };
  if (lat > 14 && lat < 23 && lng > 100 && lng < 108) return { code: 'la', name: 'Laos' };
  if (lat > 10 && lat < 15 && lng > 102 && lng < 108) return { code: 'kh', name: 'Cambodia' };
  if (lat > 5 && lat < 21 && lng > 97 && lng < 106) return { code: 'th', name: 'Thailand' };
  if (lat > 9 && lat < 29 && lng > 92 && lng < 102) return { code: 'mm', name: 'Myanmar' };
  if (lat > -11 && lat < 6 && lng > 95 && lng < 141) return { code: 'id', name: 'Indonesia' };
  if (lat > 4 && lat < 22 && lng > 116 && lng < 127) return { code: 'ph', name: 'Philippines' };
  if (lat > 23 && lat < 37 && lng > 60 && lng < 76) return { code: 'pk', name: 'Pakistan' };

  // Americas
  if (lat > 24 && lat < 49 && lng > -125 && lng < -66) return { code: 'us', name: 'United States' };
  if (lat > 49 && lat < 83 && lng > -141 && lng < -52) return { code: 'ca', name: 'Canada' };
  if (lat > 14 && lat < 33 && lng > -118 && lng < -86) return { code: 'mx', name: 'Mexico' };
  if (lat > -56 && lat < -17 && lng > -76 && lng < -66) return { code: 'cl', name: 'Chile' };
  if (lat > -55 && lat < -22 && lng > -73 && lng < -53) return { code: 'ar', name: 'Argentina' };
  if (lat > -34 && lat < 5 && lng > -74 && lng < -34) return { code: 'br', name: 'Brazil' };
  if (lat > -18 && lat < 0 && lng > -81 && lng < -68) return { code: 'pe', name: 'Peru' };
  if (lat > -4 && lat < 13 && lng > -79 && lng < -66) return { code: 'co', name: 'Colombia' };
  if (lat > 0 && lat < 13 && lng > -73 && lng < -59) return { code: 've', name: 'Venezuela' };

  // Africa
  if (lat > -35 && lat < -22 && lng > 16 && lng < 33) return { code: 'za', name: 'South Africa' };
  if (lat > 4 && lat < 14 && lng > 3 && lng < 15) return { code: 'ng', name: 'Nigeria' };
  if (lat > 3 && lat < 15 && lng > 33 && lng < 48) return { code: 'et', name: 'Ethiopia' };
  if (lat > -5 && lat < 5 && lng > 33 && lng < 42) return { code: 'ke', name: 'Kenya' };
  if (lat > 3 && lat < 22 && lng > 21 && lng < 39) return { code: 'sd', name: 'Sudan' };

  // Oceania
  if (lat > -44 && lat < -10 && lng > 112 && lng < 154) return { code: 'au', name: 'Australia' };
  if (lat > -48 && lat < -34 && lng > 166 && lng < 179) return { code: 'nz', name: 'New Zealand' };

  return { code: 'unknown', name: 'Unknown' };
};
