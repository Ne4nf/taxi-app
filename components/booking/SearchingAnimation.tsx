'use client'

import { useEffect } from 'react'
import { SEARCH_ANIMATION_DURATION } from '@/lib/types'

interface SearchingAnimationProps {
  onComplete: () => void
}

export function SearchingAnimation({ onComplete }: SearchingAnimationProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete()
    }, SEARCH_ANIMATION_DURATION)

    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <div className="text-center py-12">
      <div className="mb-6">
        <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Searching for driver...
      </h2>
      <p className="text-gray-600">This will only take a few seconds</p>
    </div>
  )
}
