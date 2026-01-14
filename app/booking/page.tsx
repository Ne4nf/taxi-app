import dynamic from 'next/dynamic'

const BookingPageClient = dynamic(
  () => import('@/components/booking/BookingPageClient').then((mod) => mod.BookingPageClient),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading booking page...</p>
      </div>
    ),
  }
)

export default function BookingPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Book Your Ride</h1>
        <p className="text-gray-600 mt-2">Enter your pickup and drop-off locations</p>
      </div>
      <BookingPageClient />
    </div>
  )
}
