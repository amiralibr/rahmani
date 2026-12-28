export const CLINIC = {
  landline: '021-44893005',
  landlineTel: '02144893005',
  mobile: '09022770662',
  mobileTel: '09022770662',
  email: 'info@saba-aramesh.ir',
  postalFa: '۱۴۶۱۶۴۶۶۳۹',
  postalEn: '1461646639',
  addressFa: 'تهران، صادقیه، ابتدای جلال آل احمد، پلاک ۴۶۳، طبقه ششم',
  addressEn: '6th Floor, No. 463, Beginning of Jalal Al-e-Ahmad Blvd., Sadeghiyeh, Tehran, Iran',
  neshanUrl: 'https://neshan.org/maps/places/35.7219,51.3372',
  lat: 35.721900,
  lng: 51.337200,
} as const;

export function osmEmbedUrl(lat: number, lng: number): string {
  const dLon = 0.0042;
  const dLat = 0.0028;
  const bbox = `${(lng - dLon).toFixed(6)},${(lat - dLat).toFixed(6)},${(lng + dLon).toFixed(6)},${(lat + dLat).toFixed(6)}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function baladUrl(lat: number, lng: number): string {
  return `https://balad.ir/location?latitude=${lat.toFixed(6)}&longitude=${lng.toFixed(6)}&zoom=16`;
}

export function googleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
}
