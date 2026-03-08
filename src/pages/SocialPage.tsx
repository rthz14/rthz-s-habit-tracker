import { useMemo, useState } from 'react'
import { useApp } from '../app/store'
import { levelFromXp, weeklyCompletions } from '../app/gamification'
import { Card, Button, Input } from '../components/ui'

type LeaderboardEntry = {
  id: string
  name: string
  avatar: string
  xp: number
  weeklyCompletions: number
  isMe: boolean
}

export function SocialPage() {
  const { state, actions } = useApp()
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')

  const myWeekly = useMemo(() => weeklyCompletions(state), [state])

  const sortedFriends = useMemo(() => {
    const me: LeaderboardEntry = {
      id: 'me',
      name: state.profile.displayName,
      avatar: state.profile.avatar,
      xp: state.stats.xp,
      weeklyCompletions: myWeekly,
      isMe: true
    }
    const all: LeaderboardEntry[] = [
      me,
      ...state.friends.map(f => ({ ...f, isMe: false }))
    ]
    return all.sort((a, b) => b.weeklyCompletions - a.weeklyCompletions)
  }, [state.friends, state.profile, myWeekly])

  const rank = sortedFriends.findIndex(f => f.id === 'me') + 1

  function addFriend() {
    if (!newName.trim()) return
    actions.addFriend(newName)
    setNewName('')
    setShowAdd(false)
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-display text-2xl font-bold">Leaderboard</div>
            <div className="mt-1 text-sm text-ink/60">Weekly completions — compete with friends</div>
          </div>
          <Button onClick={() => setShowAdd(!showAdd)}>
            {showAdd ? 'Cancel' : 'Add Rival'}
          </Button>
        </div>

        {showAdd && (
          <div className="mt-4 flex gap-2">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Enter rival name..."
              onKeyDown={(e) => e.key === 'Enter' && addFriend()}
            />
            <Button onClick={addFriend}>Add</Button>
          </div>
        )}
      </Card>

      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-ink/60">Your rank</div>
            <div className="font-display text-3xl font-bold">#{rank}</div>
          </div>
          <div className="text-right">
            <div className="text-sm text-ink/60">This week</div>
            <div className="font-display text-xl font-semibold">{myWeekly} completions</div>
          </div>
        </div>
      </Card>

      <div className="space-y-2">
        <div className="font-display text-lg font-semibold">Weekly Rankings</div>
        {sortedFriends.map((f, idx) => (
          <Card
            key={f.id}
            className={`p-3 ${f.isMe ? 'border-mint/40 bg-mint/5' : ''}`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/60 border border-line font-display font-bold text-sm">
                {idx + 1}
              </div>
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand to-mint flex items-center justify-center text-white text-lg">
                {f.avatar === 'spark' && '✨'}
                {f.avatar === 'leaf' && '🌿'}
                {f.avatar === 'fox' && '🦊'}
                {f.avatar === 'astronaut' && '🧑‍🚀'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">
                  {f.name} {f.isMe && '(You)'}
                </div>
                <div className="text-xs text-ink/60">
                  Level {levelFromXp(f.xp).level} · {f.xp} XP
                </div>
              </div>
              <div className="text-right">
                <div className="font-display font-bold">{f.weeklyCompletions}</div>
                <div className="text-xs text-ink/60">this week</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <div className="font-display text-lg font-semibold">How it works</div>
        <ul className="mt-2 space-y-1 text-sm text-ink/70">
          <li>• Complete habits daily to earn weekly points</li>
          <li>• Add rivals to compete on the leaderboard</li>
          <li>• Higher rank = more bragging rights!</li>
        </ul>
      </Card>
    </div>
  )
}
