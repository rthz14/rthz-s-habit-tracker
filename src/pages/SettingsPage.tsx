import { useState } from 'react'
import { useApp } from '../app/store'
import { exportState, importState } from '../app/storage'
import { AVATAR_CHOICES } from '../data/rewards'
import type { ThemeId } from '../app/types'
import { Card, Button, Input } from '../components/ui'

const THEMES: { id: ThemeId; label: string; desc: string }[] = [
  { id: 'sunrise', label: 'Sunrise', desc: 'Warm teal & amber tones' },
  { id: 'forest', label: 'Forest', desc: 'Fresh green with mint highlights' },
  { id: 'studio', label: 'Studio', desc: 'Bold blue with crisp contrast' },
]

export function SettingsPage() {
  const { state, dispatch } = useApp()
  const [displayName, setDisplayName] = useState(state.profile.displayName)
  const [showImport, setShowImport] = useState(false)
  const [importData, setImportData] = useState('')

  function saveProfile() {
    dispatch({ type: 'profile/set', displayName: displayName.trim() || 'You', avatar: state.profile.avatar })
    dispatch({ type: 'toast/add', toast: { id: `toast_${Date.now()}`, title: 'Saved', message: 'Profile updated.', tone: 'success', createdAt: Date.now() } })
  }

  function handleExport() {
    const data = exportState(state)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `habit-quest-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    dispatch({ type: 'toast/add', toast: { id: `toast_${Date.now()}`, title: 'Exported', message: 'Data saved to file.', tone: 'success', createdAt: Date.now() } })
  }

  function handleImport() {
    try {
      const parsed = importState(importData)
      dispatch({ type: 'data/replace', nextState: parsed })
      dispatch({ type: 'toast/add', toast: { id: `toast_${Date.now()}`, title: 'Imported', message: 'Data restored successfully.', tone: 'success', createdAt: Date.now() } })
      setImportData('')
      setShowImport(false)
    } catch {
      dispatch({ type: 'toast/add', toast: { id: `toast_${Date.now()}`, title: 'Error', message: 'Invalid backup file.', tone: 'warning', createdAt: Date.now() } })
    }
  }

  function requestNotificationPermission() {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        dispatch({ type: 'toast/add', toast: { id: `toast_${Date.now()}`, title: 'Notifications', message: permission === 'granted' ? 'Enabled!' : 'Denied.', tone: permission === 'granted' ? 'success' : 'warning', createdAt: Date.now() } })
      })
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <div className="font-display text-2xl font-bold">Settings</div>
        <div className="mt-1 text-sm text-ink/60">Customize your profile and app preferences</div>
      </Card>

      <Card className="p-4">
        <div className="font-display text-lg font-semibold">Profile</div>
        <div className="mt-4 space-y-4">
          <div>
            <div className="text-xs font-semibold text-ink/60 mb-1">Display Name</div>
            <Input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div>
            <div className="text-xs font-semibold text-ink/60 mb-2">Avatar</div>
            <div className="flex gap-2">
              {AVATAR_CHOICES.map(av => (
                <button
                  key={av.id}
                  type="button"
                  className={`h-12 w-12 rounded-full flex items-center justify-center text-xl transition ${
                    state.profile.avatar === av.id
                      ? 'ring-2 ring-offset-2 ring-brand'
                      : 'hover:scale-105'
                  }`}
                  onClick={() => dispatch({ type: 'profile/set', displayName: state.profile.displayName, avatar: av.id })}
                >
                  {av.id === 'spark' && '✨'}
                  {av.id === 'leaf' && '🌿'}
                  {av.id === 'fox' && '🦊'}
                  {av.id === 'astronaut' && '🧑‍🚀'}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={saveProfile}>Save Profile</Button>
        </div>
      </Card>

      <Card className="p-4">
        <div className="font-display text-lg font-semibold">Theme</div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {THEMES.map(theme => (
            <button
              key={theme.id}
              type="button"
              className={`rounded-xl border p-3 text-left transition ${
                state.theme === theme.id
                  ? 'border-mint/40 bg-mint/5'
                  : 'border-line hover:bg-white/50'
              }`}
              onClick={() => dispatch({ type: 'theme/set', theme: theme.id })}
            >
              <div className="font-semibold">{theme.label}</div>
              <div className="text-xs text-ink/60">{theme.desc}</div>
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-4">
        <div className="font-display text-lg font-semibold">Notifications</div>
        <div className="mt-3">
          {typeof Notification !== 'undefined' ? (
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">Browser Notifications</div>
                <div className="text-sm text-ink/60">
                  Status: {Notification.permission === 'granted' ? 'Enabled' : Notification.permission === 'denied' ? 'Denied' : 'Not requested'}
                </div>
              </div>
              {Notification.permission === 'default' && (
                <Button tone="ghost" onClick={requestNotificationPermission}>
                  Enable
                </Button>
              )}
            </div>
          ) : (
            <div className="text-sm text-ink/60">Notifications not available in this browser</div>
          )}
        </div>
        <div className="mt-4 text-sm text-ink/60">
          Tip: Keep the app open to receive in-app reminder toasts. Browser notifications work in the background when enabled.
        </div>
      </Card>

      <Card className="p-4">
        <div className="font-display text-lg font-semibold">Data</div>
        <div className="mt-3 space-y-3">
          <div>
            <div className="text-sm text-ink/70 mb-2">Export your data as a JSON file for backup.</div>
            <Button tone="ghost" onClick={handleExport}>
              Export Backup
            </Button>
          </div>
          <div className="border-t border-line pt-3">
            <div className="text-sm text-ink/70 mb-2">Import data from a backup file.</div>
            {!showImport ? (
              <Button tone="ghost" onClick={() => setShowImport(true)}>
                Import Backup
              </Button>
            ) : (
              <div className="space-y-2">
                <Input
                  value={importData}
                  onChange={(e) => setImportData(e.target.value)}
                  placeholder="Paste backup JSON here..."
                  className="font-mono text-xs"
                />
                <div className="flex gap-2">
                  <Button onClick={handleImport} disabled={!importData.trim()}>
                    Restore
                  </Button>
                  <Button tone="ghost" onClick={() => { setShowImport(false); setImportData('') }}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="font-display text-lg font-semibold">About</div>
        <div className="mt-2 text-sm text-ink/70 space-y-1">
          <p>rthz's Habit Quest — A gamified habit tracker</p>
          <p>Version 1.0.0</p>
          <p className="pt-2">Built with React, TypeScript, and Tailwind CSS.</p>
        </div>
      </Card>
    </div>
  )
}
