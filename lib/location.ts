export interface Location {
  latitude: number
  longitude: number
}

export function calculateDistance(point1: Location, point2: Location): number {
  const R = 6371 // Radius of the Earth in km
  const dLat = ((point2.latitude - point1.latitude) * Math.PI) / 180
  const dLon = ((point2.longitude - point1.longitude) * Math.PI) / 180

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((point1.latitude * Math.PI) / 180) *
      Math.cos((point2.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c // Distance in km

  return distance
}

export function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  return calculateDistance({ latitude: lat1, longitude: lon1 }, { latitude: lat2, longitude: lon2 })
}
