export const HARAM_CENTER = [21.4225, 39.8262];
export const NEARBY_RADIUS_KM = 10;

export const hasCoordinates = (mosque) =>
  typeof mosque?.latitude === "number" && typeof mosque?.longitude === "number";

export function distanceKm(origin, destination) {
  const R = 6371;
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(destination[0] - origin[0]);
  const dLng = toRad(destination[1] - origin[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(origin[0])) * Math.cos(toRad(destination[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} م`;
  return `${km.toFixed(1)} كم`;
}