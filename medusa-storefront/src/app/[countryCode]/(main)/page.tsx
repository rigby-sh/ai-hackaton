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
    <div className="min-h-screen bg-kiosk-dark flex flex-col">
      {/* Initialize products in store */}
      <ProductsInitializer allProducts={allProducts} />

      {/* Voice Controller (Floating Center Bottom) */}
      <VoiceController
        wsUrl={process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080"}
        autoConnect={true}
      />

      {/* Main Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Conversation Panel (1/4) */}
        <aside className="w-1/4 min-w-[320px] border-r-2 border-gold-500/30">
          <VoiceTranscript />
        </aside>

        {/* Right: Product Grid (3/4) */}
        <main className="flex-1 overflow-y-auto pb-64 px-8 py-12">
          <ProductGrid products={products} />
        </main>
      </div>

      {/* Dynamic Cart (Fixed Bottom) */}
      <DynamicCart />

      {/* Customization Modal */}
      <CustomizationModal />
    </div>
  )
}
