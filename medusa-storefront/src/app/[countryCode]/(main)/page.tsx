import { Metadata } from "next"
import { getAllProducts, getAllProductsIncludingModifiers } from "@lib/data/voice-products"
import { VoiceController } from "@modules/voice/components/voice-controller"
import { VoiceTranscript } from "@modules/voice/components/voice-transcript"
import { ProductGrid } from "@modules/voice/components/product-grid"
import { DynamicCart } from "@modules/voice/components/dynamic-cart"
import { CustomizationModal } from "@modules/voice/components/customization-modal"
import { ProductsInitializer } from "@modules/voice/components/products-initializer"

export const metadata: Metadata = {
  title: "Voice Order - Restaurant",
  description: "Order food using your voice",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  // Fetch all products (including modifier groups for client-side operations)
  const allProducts = await getAllProductsIncludingModifiers(countryCode)
  // Filter to get regular products only for display
  const products = allProducts.filter(p => !p.metadata?.is_modifier_group)


  return (
    <div className="min-h-screen bg-gray-50">
      {/* Initialize products in store */}
      <ProductsInitializer allProducts={allProducts} />

      {/* Voice Controller (Fixed Top Right) */}
      <VoiceController
        wsUrl={process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080"}
      />

      {/* Voice Transcript (Fixed Bottom Left) */}
      <VoiceTranscript />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Voice Order</h1>
          <p className="text-gray-600">
            Click &quot;Start Voice Order&quot; and tell us what you&apos;d like
            to eat!
          </p>
        </div>

        {/* Product Grid */}
        <ProductGrid products={products} />
      </main>

      {/* Dynamic Cart (Fixed Bottom) */}
      <DynamicCart />

      {/* Customization Modal */}
      <CustomizationModal />
    </div>
  )
}
