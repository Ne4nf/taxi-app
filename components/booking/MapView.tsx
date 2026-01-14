'use client'

import { useEffect, useState } from 'react'
import type { Location } from '@/lib/types'

interface MapViewProps {
  pickup?: Location | null
  dropoff?: Location | null
  onLocationSelect?: (location: Location) => void
}

export function MapView({ pickup, dropoff, onLocationSelect }: MapViewProps) {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) {
    return (
      <div className="h-96 w-full bg-gray-200 rounded-lg flex items-center justify-center">
        <p className="text-gray-600">Loading map...</p>
      </div>
    )
  }

  // Dynamic import to avoid SSR issues
  const MapContainer = require('react-leaflet').MapContainer
  const TileLayer = require('react-leaflet').TileLayer
  const Marker = require('react-leaflet').Marker
  const Popup = require('react-leaflet').Popup

  const DEFAULT_CENTER: [number, number] = [21.0285, 105.8542] // Hanoi, Vietnam

  return (
    <div className="h-96 w-full rounded-lg overflow-hidden border border-gray-300">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={13}
        className="h-full w-full"
        onClick={(e: any) => {
          if (onLocationSelect) {
            const { lat, lng } = e.latlng
            onLocationSelect({
              address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
              latitude: lat,
              longitude: lng,
            })
          }
        }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {pickup && (
          <Marker position={[pickup.latitude, pickup.longitude]}>
            <Popup>Pickup: {pickup.address}</Popup>
          </Marker>
        )}
        {dropoff && (
          <Marker position={[dropoff.latitude, dropoff.longitude]}>
            <Popup>Drop-off: {dropoff.address}</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  )
}
