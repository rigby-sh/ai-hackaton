"use client"

import { useState, useEffect } from "react"
import { useVoiceStore } from "@lib/store/voice-store"
import { HttpTypes } from "@medusajs/types"
import { motion } from "framer-motion"
import { VariantSelector } from "./variant-selector"
import { ModifierGroup } from "./modifier-group"
import { ModifierProgress } from "./modifier-progress"
import { ModifierBreadcrumb } from "./modifier-breadcrumb"

interface ModifierGroupData {
  id: string
  title: string
  is_required: boolean
  variants: Array<{
    id: string
    title: string
    price: number
    currency_code: string
    metadata?: {
      modifier_groups?: string[]
    }
  }>
}

interface NavigationLevel {
  groups: ModifierGroupData[]
  title: string
  parentVariantId?: string
}

export function CustomizationModal() {
  const { isCustomizing, customizationData, closeCustomization, allProducts } = useVoiceStore()

  const [selectedVariant, setSelectedVariant] = useState<HttpTypes.StoreProductVariant | null>(null)
  const [mainModifierGroups, setMainModifierGroups] = useState<ModifierGroupData[]>([]) // Top-level groups
  const [currentMainStepIndex, setCurrentMainStepIndex] = useState(0) // Which main group we're showing
  const [selectedModifiers, setSelectedModifiers] = useState<Map<string, string[]>>(new Map())
  const [expandedOptionIds, setExpandedOptionIds] = useState<Set<string>>(new Set()) // Track expanded options
  const [nestedGroupsCache, setNestedGroupsCache] = useState<Map<string, ModifierGroupData[]>>(new Map()) // Cache nested groups
  const [isLoadingModifiers, setIsLoadingModifiers] = useState(false)

  // Reset when modal opens/closes
  useEffect(() => {
    if (!isCustomizing) {
      setSelectedVariant(null)
      setMainModifierGroups([])
      setCurrentMainStepIndex(0)
      setSelectedModifiers(new Map())
      setExpandedOptionIds(new Set())
      setNestedGroupsCache(new Map())
    }
  }, [isCustomizing])

  // Fetch main modifier groups when variant is selected
  useEffect(() => {
    if (!selectedVariant) return


    const fetchModifiers = async () => {
      setIsLoadingModifiers(true)

      try {
        const modifierGroupIds = (selectedVariant as any).metadata?.modifier_groups || []

        if (modifierGroupIds.length === 0) {
          setMainModifierGroups([])
          setIsLoadingModifiers(false)
          return
        }

        const groups = await fetchModifierGroupsByIds(modifierGroupIds)

        // Store all main groups, we'll show them one at a time
        setMainModifierGroups(groups)
        setCurrentMainStepIndex(0)
        setExpandedOptionIds(new Set()) // Clear expansions
        setNestedGroupsCache(new Map()) // Clear cache
      } catch (error) {
        setMainModifierGroups([])
      } finally {
        setIsLoadingModifiers(false)
      }
    }

    fetchModifiers()
  }, [selectedVariant])

  // Helper function to transform Medusa products into ModifierGroupData
  const transformProductToModifierGroup = (product: HttpTypes.StoreProduct): ModifierGroupData => {
    return {
      id: product.id!,
      title: product.title!,
      is_required: (product.metadata as any)?.is_required === true,
      variants: (product.variants || []).map(variant => ({
        id: variant.id!,
        title: variant.title!,
        price: variant.calculated_price?.calculated_amount || 0,
        currency_code: variant.calculated_price?.currency_code || 'usd',
        metadata: variant.metadata as any,
      })),
    }
  }

  const fetchModifierGroupsByIds = async (ids: string[]): Promise<ModifierGroupData[]> => {
    try {
      // Filter modifier groups from already-loaded products
      const modifierProducts = allProducts.filter(product =>
        ids.includes(product.id!) && product.metadata?.is_modifier_group === true
      )

      // Transform products into ModifierGroupData format
      const modifierGroups = modifierProducts.map(transformProductToModifierGroup)

      return modifierGroups
    } catch (error) {
      return []
    }
  }

  if (!isCustomizing || !customizationData) return null

  const { product } = customizationData

  // Current main modifier group to display
  const currentMainGroup = mainModifierGroups[currentMainStepIndex]

  const handleVariantSelect = (variant: HttpTypes.StoreProductVariant) => {
    setSelectedVariant(variant)
  }

  const handleModifierSelect = async (groupId: string, variantId: string, groupData: ModifierGroupData) => {
    const isMultiSelect = !groupData.is_required

    // Check if this option is currently selected (before toggle)
    const currentSelections = selectedModifiers.get(groupId) || []
    const isCurrentlySelected = currentSelections.includes(variantId)
    const willBeSelected = isMultiSelect ? !isCurrentlySelected : true

    // Update selection
    setSelectedModifiers(prev => {
      const newMap = new Map(prev)
      const current = newMap.get(groupId) || []

      if (isMultiSelect) {
        if (current.includes(variantId)) {
          // Deselecting in multi-select
          const filtered = current.filter(id => id !== variantId)
          if (filtered.length === 0) {
            newMap.delete(groupId)
          } else {
            newMap.set(groupId, filtered)
          }
        } else {
          // Selecting in multi-select
          newMap.set(groupId, [...current, variantId])
        }
      } else {
        // Single select - always replace
        newMap.set(groupId, [variantId])
      }

      return newMap
    })

    // Check for nested modifier groups
    const selectedVariantData = groupData.variants.find(v => v.id === variantId)
    const nestedGroupIds = selectedVariantData?.metadata?.modifier_groups || []

    // Handle expansion/collapse for nested groups
    if (nestedGroupIds.length > 0) {
      if (willBeSelected) {
        // EXPAND: Fetch and cache nested groups
        setExpandedOptionIds(prev => new Set(prev).add(variantId))

        // Check if already cached
        if (!nestedGroupsCache.has(variantId)) {
          setIsLoadingModifiers(true)
          try {
            const nestedGroups = await fetchModifierGroupsByIds(nestedGroupIds)
            setNestedGroupsCache(prev => new Map(prev).set(variantId, nestedGroups))
          } catch (error) {
          } finally {
            setIsLoadingModifiers(false)
          }
        }
      } else {
        // COLLAPSE: Remove from expanded and clear nested selections
        setExpandedOptionIds(prev => {
          const updated = new Set(prev)
          updated.delete(variantId)
          return updated
        })

        // Clear selections for nested groups recursively
        const clearNestedSelections = (optionId: string) => {
          const cached = nestedGroupsCache.get(optionId)
          if (cached) {
            cached.forEach(nestedGroup => {
              setSelectedModifiers(prev => {
                const newMap = new Map(prev)
                newMap.delete(nestedGroup.id)
                return newMap
              })

              // Recursively clear deeper nested selections
              nestedGroup.variants.forEach(v => {
                if (expandedOptionIds.has(v.id)) {
                  clearNestedSelections(v.id)
                }
              })
            })
          }
        }

        clearNestedSelections(variantId)
      }
    }
  }

  const handleNextMainStep = () => {
    // Move to next main step
    if (currentMainStepIndex < mainModifierGroups.length - 1) {
      setCurrentMainStepIndex(prev => prev + 1)
    }
  }

  const handleSkipMainStep = () => {
    // Clear any selections for current main group (and nested)
    if (currentMainGroup) {
      const clearGroupSelections = (groupId: string) => {
        const selections = selectedModifiers.get(groupId)
        if (selections) {
          selections.forEach(variantId => {
            // Clear nested selections recursively
            const cached = nestedGroupsCache.get(variantId)
            if (cached) {
              cached.forEach(nestedGroup => {
                clearGroupSelections(nestedGroup.id)
              })
            }
          })
        }
        setSelectedModifiers(prev => {
          const newMap = new Map(prev)
          newMap.delete(groupId)
          return newMap
        })
      }

      clearGroupSelections(currentMainGroup.id)
    }

    // Move to next step
    handleNextMainStep()
  }

  const handleBackButton = () => {
    // Go to previous main step
    if (currentMainStepIndex > 0) {
      setCurrentMainStepIndex(prev => prev - 1)
    }
  }

  const canProceed = () => {
    if (!selectedVariant) return false
    if (!currentMainGroup) return true

    // Recursive function to validate a group and its nested selections
    const validateGroup = (group: ModifierGroupData, depth: number = 0): boolean => {
      const indent = "  ".repeat(depth)

      // If group is required, check if it has selections
      if (group.is_required) {
        const selections = selectedModifiers.get(group.id)
        if (!selections || selections.length === 0) {
          return false
        }
      } else {
        const selections = selectedModifiers.get(group.id)
      }

      // Check nested groups for selected options
      const selections = selectedModifiers.get(group.id) || []
      for (const variantId of selections) {
        const nestedGroups = nestedGroupsCache.get(variantId)
        if (nestedGroups && nestedGroups.length > 0) {
          for (const nestedGroup of nestedGroups) {
            if (!validateGroup(nestedGroup, depth + 1)) {
              return false
            }
          }
        }
      }

      return true
    }

    // Validate current main group and all its nested selections
    const isValid = validateGroup(currentMainGroup)
    return isValid
  }

  const getButtonText = () => {
    if (!selectedVariant) return 'Select Size First'

    if (!currentMainGroup) return 'Add to Cart'

    // Check if current main group has missing required selections
    const checkRequiredSelections = (group: ModifierGroupData): string | null => {
      if (group.is_required) {
        const selections = selectedModifiers.get(group.id)
        if (!selections || selections.length === 0) {
          return `Select ${group.title}`
        }

        // Check nested groups for selected options
        for (const variantId of selections) {
          const nestedGroups = nestedGroupsCache.get(variantId)
          if (nestedGroups && nestedGroups.length > 0) {
            for (const nestedGroup of nestedGroups) {
              const nestedError = checkRequiredSelections(nestedGroup)
              if (nestedError) return nestedError
            }
          }
        }
      }
      return null
    }

    const error = checkRequiredSelections(currentMainGroup)
    if (error) return error

    return 'Add to Cart'
  }

  const handleAddToCart = () => {
    closeCustomization()
  }

  // Recursive function to render modifier group with nested groups inline
  const renderModifierGroup = (group: ModifierGroupData, level: number = 0): JSX.Element => {
    const selections = selectedModifiers.get(group.id) || []

    return (
      <div key={group.id} className={level > 0 ? "ml-8 mt-3 border-l-2 border-blue-200 pl-4" : ""}>
        <ModifierGroup
          group={group}
          selectedVariantIds={selections}
          onSelect={(variantId) => handleModifierSelect(group.id, variantId, group)}
          isMultiSelect={!group.is_required}
        />

        {/* Render nested groups for selected options */}
        {selections.map(variantId => {
          const isExpanded = expandedOptionIds.has(variantId)
          const nestedGroups = nestedGroupsCache.get(variantId)

          if (isExpanded && nestedGroups && nestedGroups.length > 0) {
            return (
              <div key={variantId} className="mt-2">
                {nestedGroups.map(nestedGroup => renderModifierGroup(nestedGroup, level + 1))}
              </div>
            )
          }
          return null
        })}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b-2 border-gold-500 bg-gradient-to-r from-slate-900 to-slate-800">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-3xl font-bold text-white">
                Customize Your Order
              </h2>
              <p className="text-slate-300 mt-2 text-lg">{product.title}</p>
              {selectedVariant && (
                <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-gold-500/20 rounded-full">
                  <div className="w-2 h-2 bg-gold-400 rounded-full" />
                  <span className="text-sm text-gold-300 font-medium">
                    {selectedVariant.title}
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={closeCustomization}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Progress */}
          {selectedVariant && mainModifierGroups.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-400">
                  Step {currentMainStepIndex + 1} of {mainModifierGroups.length}
                </span>
                <span className="text-sm text-gold-400 font-medium">
                  {Math.round(((currentMainStepIndex + 1) / mainModifierGroups.length) * 100)}%
                </span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentMainStepIndex + 1) / mainModifierGroups.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-gradient-to-r from-gold-500 to-gold-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Step Title (for main modifier groups) */}
          {selectedVariant && currentMainGroup && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-2xl font-bold text-slate-900">
                  {currentMainGroup.title}
                </h3>
                {!currentMainGroup.is_required && (
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full">
                    Optional
                  </span>
                )}
              </div>
              {currentMainGroup.is_required && (
                <p className="text-sm text-slate-500">
                  Please select an option to continue
                </p>
              )}
            </motion.div>
          )}

          {/* Step 1: Variant Selection */}
          {!selectedVariant && (
            <VariantSelector
              product={product}
              selectedVariantId={selectedVariant?.id}
              onSelect={handleVariantSelect}
            />
          )}

          {/* Step 2+: Modifier Group with Inline Nested Groups */}
          {selectedVariant && !isLoadingModifiers && currentMainGroup && (
            renderModifierGroup(currentMainGroup)
          )}

          {/* Loading state */}
          {isLoadingModifiers && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-3 border-gold-500"></div>
              <span className="ml-4 text-slate-600 font-medium">Loading options...</span>
            </div>
          )}

          {/* No modifiers */}
          {selectedVariant && !isLoadingModifiers && !currentMainGroup && (
            <div className="text-center py-12">
              <p className="text-slate-500 text-lg">No customization options available for this item.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t-2 border-slate-200 bg-slate-50">
          <div className="flex gap-3">
            {/* Back Button */}
            {currentMainStepIndex > 0 && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleBackButton}
                className="px-6 py-3 border-2 border-slate-300 text-slate-700 rounded-xl font-semibold hover:bg-slate-100 transition-colors"
              >
                ← Back
              </motion.button>
            )}

            {/* Cancel Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={closeCustomization}
              className="px-6 py-3 border-2 border-slate-300 text-slate-700 rounded-xl font-semibold hover:bg-slate-100 transition-colors"
            >
              Cancel
            </motion.button>

            {/* Skip Button (only for optional groups) */}
            {currentMainGroup && !currentMainGroup.is_required && currentMainStepIndex < mainModifierGroups.length - 1 && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSkipMainStep}
                className="px-6 py-3 border-2 border-slate-400 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
              >
                Skip →
              </motion.button>
            )}

            {/* Next Button (if not at last main step) */}
            {currentMainStepIndex < mainModifierGroups.length - 1 && (
              <motion.button
                whileHover={canProceed() ? { scale: 1.02 } : {}}
                whileTap={canProceed() ? { scale: 0.98 } : {}}
                onClick={handleNextMainStep}
                disabled={!canProceed()}
                className={`
                  flex-1 px-6 py-4 rounded-xl font-bold transition-all text-lg
                  ${canProceed()
                    ? 'bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-400 hover:to-gold-500 text-white shadow-lg'
                    : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  }
                `}
              >
                Next →
              </motion.button>
            )}

            {/* Add to Cart Button (last step) */}
            {currentMainStepIndex === mainModifierGroups.length - 1 && (
              <motion.button
                whileHover={canProceed() ? { scale: 1.02 } : {}}
                whileTap={canProceed() ? { scale: 0.98 } : {}}
                onClick={handleAddToCart}
                disabled={!canProceed()}
                className={`
                  flex-1 px-6 py-4 rounded-xl font-bold transition-all text-lg
                  ${canProceed()
                    ? 'bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-400 hover:to-gold-500 text-white shadow-lg shadow-gold-500/50'
                    : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  }
                `}
              >
                {getButtonText()}
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
