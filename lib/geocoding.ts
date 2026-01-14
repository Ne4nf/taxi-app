import type { Location } from './types'

/**
 * Geocode an address using Nominatim API (OpenStreetMap)
 * @param address - The address string to geocode
 * @returns Location object or null if geocoding fails
 */
export async function geocodeAddress(
  address: string
): Promise<Location | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        address
      )}`,
      {
        headers: {
          'User-Agent': 'Taxi-App-MVP',
        },
      }
    )

    if (!response.ok) {
      return null
    }

    const results = await response.json()

    if (results.length === 0) {
      return null
    }

    const { lat, lon, display_name } = results[0]

    return {
      address,
      latitude: parseFloat(lat),
      longitude: parseFloat(lon),
      display_name,
    }
  } catch (error) {
    console.error('Geocoding error:', error)
    return null
  }
}
