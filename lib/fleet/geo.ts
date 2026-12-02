// lib/fleet/geo.ts — distance + reverse geocoding for fleet stops.
export function metersBetween(a: [number, number], b: [number, number]) {
  const R = 6371000, t = Math.PI / 180;
  const dLat = (b[0] - a[0]) * t, dLon = (b[1] - a[1]) * t;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

/** Street address for a point (OpenStreetMap Nominatim, max 1 request/second). */
export async function reverseGeocode(lat: number, lon: number): Promise<string | null> {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&lat=${lat}&lon=${lon}`, {
      headers: { "User-Agent": "envirocare-fleet-report/1.0" },
    });
    if (!r.ok) return null;
    const j = await r.json();
    const a = j.address || {};
    const street = [a.house_number, a.road].filter(Boolean).join(" ");
    const city = a.city || a.town || a.village || a.hamlet || a.county || "";
    return [street || j.name, city, a.postcode].filter(Boolean).join(", ") || j.display_name || null;
  } catch {
    return null;
  }
}
