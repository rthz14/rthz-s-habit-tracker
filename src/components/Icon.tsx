import {
  BadgeCheck,
  BookOpen,
  Brain,
  ChevronRight,
  CircleDollarSign,
  Droplet,
  Flame,
  Footprints,
  Gift,
  Home,
  Settings,
  Sparkles,
  Swords,
  Trophy,
  Users,
} from 'lucide-react'

const MAP = {
  Home,
  Trophy,
  Users,
  Gift,
  Settings,

  Droplet,
  BookOpen,
  Footprints,
  Brain,
  Flame,
  Sparkles,
  Swords,
  BadgeCheck,
  CircleDollarSign,
  ChevronRight,
}

export type IconName = keyof typeof MAP

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const Cmp = MAP[name]
  return <Cmp className={className} />
}
