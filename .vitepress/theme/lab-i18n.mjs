import { computed } from 'vue'
import { useData } from 'vitepress'
import { inlineLabs, labLabels } from '../article-labs.mjs'
import { editions } from '../editions.mjs'

// Lab-specific messages stay in the async component's chunk.
export function useLabCopy(name, copy) {
  const { localeIndex } = useData()
  const lab = inlineLabs.find(item => item.id === name + '-lab')
  const t = computed(() => copy[localeIndex.value])
  const common = computed(() => {
    const key = localeIndex.value
    return { ...labLabels[key], question: (key === 'root' ? lab : lab[key]).question }
  })
  const localLink = path => editions[localeIndex.value].home + path.slice(1)
  return { t, common, localLink }
}
