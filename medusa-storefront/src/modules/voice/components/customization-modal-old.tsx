"use client"

import { useVoiceStore } from "@lib/store/voice-store"
import { ModifierGroup } from "./modifier-group"
import { ModifierProgress } from "./modifier-progress"
import { useVoiceSession } from "@lib/hooks/useVoiceSession"

export function CustomizationModal() {
  const {
    isCustomizing,
    customizationData,
    selectedModifiers,
    selectModifier,
    closeCustomization,
  } = useVoiceStore()

  const { sendModifierSelection } = useVoiceSession({
    wsUrl: process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:9000/voice",
  })

  if (!isCustomizing || !customizationData) return null

  const { product, variant, modifierGroups, currentStep, totalSteps } = customizationData

  const handleModifierSelect = (groupId: string, variantId: string) => {
    // Determine if this is a multi-select group (not required groups are usually multi-select)
    const group = modifierGroups.find(g => g.id === groupId)
    const isMultiSelect = !group?.is_required

    // Update local state
    selectModifier(groupId, variantId, isMultiSelect)

    // Send to backend via WebSocket
    sendModifierSelection(groupId, variantId)
  }

  const handleClose = () => {
    closeCustomization()
  }

  const canProceed = () => {
    // Check if all required modifier groups have selections
    return modifierGroups
      .filter(g => g.is_required)
      .every(g => {
        const selected = selectedModifiers.get(g.id)
        return selected && selected.length > 0
      })
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-green-50 to-blue-50">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Customize Your Order
              </h2>
              <p className="text-gray-600 mt-1">
                {product.title} - {variant.title}
              </p>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Progress */}
          <ModifierProgress current={currentStep} total={totalSteps} />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {modifierGroups.map((group) => (
            <ModifierGroup
              key={group.id}
              group={group}
              selectedVariantIds={selectedModifiers.get(group.id) || []}
              onSelect={(variantId) => handleModifierSelect(group.id, variantId)}
              isMultiSelect={!group.is_required}
            />
          ))}

          {/* Voice instruction */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-sm font-medium text-blue-900">
                  💡 Use your voice!
                </p>
                <p className="text-sm text-blue-700 mt-1">
                  You can select options by speaking, or click them directly.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex gap-3">
            <button
              onClick={handleClose}
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                // In real implementation, this would confirm and add to cart
                // For now, just close
                closeCustomization()
              }}
              disabled={!canProceed()}
              className={`
                flex-1 px-6 py-3 rounded-lg font-semibold transition-colors
                ${canProceed()
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }
              `}
            >
              {canProceed() ? 'Add to Cart' : 'Complete Required Options'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
