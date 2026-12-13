export const CLINIC = {
  landline: '021-44893005',
  landlineTel: '02144893005',
  mobile: '09022770662',
  mobileTel: '09022770662',
  email: 'info@saba-aramesh.ir',
  postalFa: '۱۴۷۳۱۷۷۹۳۵',
  postalEn: '1473177935',
  addressFa: 'تهران، خیابان اشرفی اصفهانی، خیابان ناطق نوری، خیابان امام رضا، کوچه امام حسین، پلاک ۱۵، واحد ۱۶',
  addressEn: 'Unit 16, No. 15, Imam Hossein Alley, Imam Reza St., Nategh Nouri St., Ashrafi Esfahani Blvd., Tehran, Iran',
  neshanUrl: 'https://nshn.ir/_bvo1T5xME2q',
  lat: 35.7456599,
  lng: 51.329951,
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
