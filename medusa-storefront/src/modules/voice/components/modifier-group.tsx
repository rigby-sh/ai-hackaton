"use client"

import { ModifierGroup as ModifierGroupType } from "types/voice"
import { ModifierOption } from "./modifier-option"

interface ModifierGroupProps {
  group: ModifierGroupType
  selectedVariantIds: string[]
  onSelect: (variantId: string) => void
  isMultiSelect?: boolean
}

export function ModifierGroup({
  group,
  selectedVariantIds,
  onSelect,
  isMultiSelect = false,
}: ModifierGroupProps) {
  return (
    <div className="space-y-3">
      {/* Group Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          {group.title}
          {group.is_required && (
            <span className="ml-2 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded">
              Required
            </span>
          )}
        </h3>
        {isMultiSelect && (
          <span className="text-xs text-gray-500">Select all that apply</span>
        )}
      </div>

      {/* Options */}
      <div className="space-y-2">
        {group.variants.map((variant) => (
          <ModifierOption
            key={variant.id}
            variant={variant}
            isSelected={selectedVariantIds.includes(variant.id)}
            onSelect={() => onSelect(variant.id)}
          />
        ))}
      </div>
    </div>
  )
}
