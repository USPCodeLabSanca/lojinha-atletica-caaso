export type Campaign = {
  id: string
  title: string
  description: string
  startDate: string
  endDate: string
  bannerUrl: string | null
  productIds: string[]
  active: boolean
}

const STORAGE_KEY = '@caaso:campaigns'
const CAMPAIGNS_CHANGED_EVENT = 'caaso:campaigns-changed'
let campaigns = readCampaigns()

function isCampaign(value: unknown): value is Campaign {
  if (!value || typeof value !== 'object') return false
  const campaign = value as Record<string, unknown>
  return typeof campaign.id === 'string' && typeof campaign.title === 'string' &&
    typeof campaign.description === 'string' && typeof campaign.active === 'boolean' &&
    (campaign.startDate === undefined || typeof campaign.startDate === 'string') &&
    (campaign.endDate === undefined || typeof campaign.endDate === 'string') &&
    (campaign.bannerUrl === undefined || campaign.bannerUrl === null || typeof campaign.bannerUrl === 'string') &&
    Array.isArray(campaign.productIds) && campaign.productIds.every((id) => typeof id === 'string')
}

function readCampaigns(): Campaign[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = stored ? JSON.parse(stored) : []
    return Array.isArray(parsed) && parsed.every(isCampaign)
      ? parsed.map((campaign) => ({ ...campaign, startDate: campaign.startDate ?? '', endDate: campaign.endDate ?? '', bannerUrl: campaign.bannerUrl ?? null }))
      : []
  } catch { return [] }
}

function save(next: Campaign[]) {
  campaigns = next
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  window.dispatchEvent(new Event(CAMPAIGNS_CHANGED_EVENT))
}

export const campaignsService = {
  getSnapshot: () => campaigns,
  subscribe(listener: () => void) {
    const onStorage = (event: StorageEvent) => { if (event.key === STORAGE_KEY) { campaigns = readCampaigns(); listener() } }
    window.addEventListener(CAMPAIGNS_CHANGED_EVENT, listener)
    window.addEventListener('storage', onStorage)
    return () => { window.removeEventListener(CAMPAIGNS_CHANGED_EVENT, listener); window.removeEventListener('storage', onStorage) }
  },
  save,
}
