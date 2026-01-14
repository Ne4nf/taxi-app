'use client'

import { useState, useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { geocodeAddress } from '@/lib/geocoding'
import type { Location } from '@/lib/types'

interface LocationInputProps {
  label: string
  onLocationChange: (location: Location | null) => void
  placeholder?: string
}

export function LocationInput({
  label,
  onLocationChange,
  placeholder = 'Enter address...',
}: LocationInputProps) {
  const [value, setValue] = useState('')
  const [suggestions, setSuggestions] = useState<Array<{ address: string; display_name: string }>>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const debounceRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    // Debounce API calls
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    if (value.length < 3) {
      setSuggestions([])
      return
    }

    debounceRef.current = setTimeout(async () => {
      setIsLoading(true)
      setError(null)

      try {
        const result = await geocodeAddress(value)

        if (result) {
          setSuggestions([
            {
              address: result.address,
              display_name: result.display_name || result.address,
            },
          ])
        } else {
          setSuggestions([])
        }
      } catch (err) {
        setError('Failed to find address')
        setSuggestions([])
      } finally {
        setIsLoading(false)
      }
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [value])

  const handleSelect = async (address: string, display_name: string) => {
    setValue(display_name)
    setSuggestions([])

    const result = await geocodeAddress(address)
    if (result) {
      onLocationChange(result)
    } else {
      setError('Location not found')
    }
  }

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <Input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className={error ? 'border-red-500' : ''}
      />
      {isLoading && (
        <div className="mt-1 text-sm text-gray-500">Searching...</div>
      )}
      {error && <div className="mt-1 text-sm text-red-500">{error}</div>}
      {suggestions.length > 0 && (
        <ul className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => handleSelect(suggestion.address, suggestion.display_name)}
            >
              <div className="text-sm">{suggestion.display_name}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
