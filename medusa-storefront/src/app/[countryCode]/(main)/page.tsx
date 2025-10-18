import { Metadata } from "next"
import { getProductsByCategory } from "@lib/data/voice-products"
import { VoiceController } from "@modules/voice/components/voice-controller"
import { VoiceTranscript } from "@modules/voice/components/voice-transcript"
import { ProductGrid } from "@modules/voice/components/product-grid"
import { DynamicCart } from "@modules/voice/components/dynamic-cart"

export const metadata: Metadata = {
  title: "Voice Order - Restaurant",
  description: "Order food using your voice",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  // Fetch products grouped by category
  const categories = await getProductsByCategory(countryCode)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Voice Controller (Fixed Top Right) */}
      <VoiceController wsUrl={process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:9000/voice"} />

      {/* Voice Transcript (Fixed Bottom Left) */}
      <VoiceTranscript />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Voice Order
          </h1>
          <p className="text-gray-600">
            Click &quot;Start Voice Order&quot; and tell us what you&apos;d like to eat!
          </p>
        </div>

        {/* Product Grid */}
        <ProductGrid categories={categories} />
      </main>

      {/* Dynamic Cart (Fixed Bottom) */}
      <DynamicCart />
    </div>
  )
}
