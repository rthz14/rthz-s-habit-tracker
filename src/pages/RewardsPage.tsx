import { useApp } from '../app/store'
import { REWARD_ITEMS, AVATAR_CHOICES } from '../data/rewards'
import { Card, Button } from '../components/ui'

export function RewardsPage() {
  const { state, dispatch, actions } = useApp()

  const themes = REWARD_ITEMS.filter(r => r.kind === 'theme')
  const avatars = REWARD_ITEMS.filter(r => r.kind === 'avatar')

  const owned = new Set(state.ownedRewardItemIds)
  const canAfford = (cost: number) => state.stats.coins >= cost

  function buy(itemId: string, cost: number) {
    if (!canAfford(cost)) return
    actions.buyReward(itemId, cost)
  }

  function selectTheme(themeId: string) {
    const item = REWARD_ITEMS.find(r => r.id === themeId && r.theme)
    if (!item) return
    dispatch({ type: 'theme/set', theme: item.theme! })
    dispatch({ type: 'toast/add', toast: { id: `toast_${Date.now()}`, title: 'Theme Applied', message: `Switched to ${item.name}`, tone: 'success', createdAt: Date.now() } })
  }

  function selectAvatar(avatarId: string) {
    dispatch({ type: 'profile/set', displayName: state.profile.displayName, avatar: avatarId })
    dispatch({ type: 'toast/add', toast: { id: `toast_${Date.now()}`, title: 'Avatar Updated', message: `Now using ${avatarId}`, tone: 'success', createdAt: Date.now() } })
  }

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-display text-2xl font-bold">Rewards Shop</div>
            <div className="mt-1 text-sm text-ink/60">Spend coins on themes and avatars</div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-line bg-white/55 px-4 py-2">
            <span className="text-sm text-ink/60">Your coins:</span>
            <span className="font-display text-lg font-bold">{state.stats.coins}</span>
          </div>
        </div>
      </Card>

      <div>
        <div className="font-display text-xl font-semibold mb-3">Avatars</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {AVATAR_CHOICES.map(av => (
            <Card key={av.id} className={`p-4 text-center ${state.profile.avatar === av.id ? 'border-mint/40 bg-mint/5' : ''}`}>
              <div className="mx-auto h-16 w-16 rounded-full bg-gradient-to-br from-brand to-mint flex items-center justify-center text-3xl mb-2">
                {av.id === 'spark' && '✨'}
                {av.id === 'leaf' && '🌿'}
                {av.id === 'fox' && '🦊'}
                {av.id === 'astronaut' && '🧑‍🚀'}
              </div>
              <div className="font-semibold">{av.label}</div>
              {state.profile.avatar === av.id ? (
                <div className="text-xs text-mint font-semibold mt-1">Active</div>
              ) : (
                <Button tone="ghost" size="sm" className="mt-2" onClick={() => selectAvatar(av.id)}>
                  Select
                </Button>
              )}
            </Card>
          ))}
        </div>
      </div>

      <div>
        <div className="font-display text-xl font-semibold mb-3">Premium Themes</div>
        <div className="grid gap-3 sm:grid-cols-2">
          {themes.map(item => {
            const isOwned = owned.has(item.id)
            const currentTheme = state.theme === item.theme
            return (
              <Card key={item.id} className={`p-4 ${currentTheme ? 'border-mint/40 bg-mint/5' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display font-semibold">{item.name}</div>
                    <div className="text-sm text-ink/60 mt-1">{item.description}</div>
                  </div>
                  <div className="text-right">
                    {currentTheme ? (
                      <span className="text-sm font-semibold text-mint">Active</span>
                    ) : isOwned ? (
                      <Button tone="ghost" size="sm" onClick={() => selectTheme(item.id)}>
                        Apply
                      </Button>
                    ) : (
                      <div>
                        <div className="text-sm font-semibold">{item.costCoins} coins</div>
                        <Button
                          size="sm"
                          className="mt-1"
                          disabled={!canAfford(item.costCoins)}
                          onClick={() => buy(item.id, item.costCoins)}
                        >
                          Buy
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      <div>
        <div className="font-display text-xl font-semibold mb-3">Avatar Packs</div>
        <div className="grid gap-3 sm:grid-cols-2">
          {avatars.map(item => {
            const isOwned = owned.has(item.id)
            return (
              <Card key={item.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-brand to-mint flex items-center justify-center text-xl">
                      {item.avatar === 'fox' && '🦊'}
                      {item.avatar === 'astronaut' && '🧑‍🚀'}
                    </div>
                    <div>
                      <div className="font-semibold">{item.name}</div>
                      <div className="text-sm text-ink/60">{item.description}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    {isOwned ? (
                      <span className="text-sm font-semibold text-mint">Owned</span>
                    ) : (
                      <div>
                        <div className="text-sm font-semibold">{item.costCoins} coins</div>
                        <Button
                          size="sm"
                          className="mt-1"
                          disabled={!canAfford(item.costCoins)}
                          onClick={() => buy(item.id, item.costCoins)}
                        >
                          Buy
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      <Card className="p-4">
        <div className="font-display text-lg font-semibold">How to earn coins</div>
        <ul className="mt-2 space-y-1 text-sm text-ink/70">
          <li>• Complete habits to earn +1 coin per completion</li>
          <li>• Unlock achievements to earn +25 coins</li>
          <li>• Complete challenges for bonus coin rewards</li>
          <li>• Build streaks for bonus XP (which earns more coins indirectly!)</li>
        </ul>
      </Card>
    </div>
  )
}
