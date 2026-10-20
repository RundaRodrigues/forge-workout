import { House, Dumbbell, ChartNoAxesCombined, LayoutList } from 'lucide-react'

export default function Navigation({ screen, setScreen, hasActiveWorkout }) {
  const tabs = [
    { id: 'home', label: 'Início', icon: House },
    { id: 'workout', label: 'Treino', icon: Dumbbell, dot: hasActiveWorkout },
    { id: 'history', label: 'Histórico', icon: ChartNoAxesCombined },
    { id: 'programs', label: 'Programas', icon: LayoutList },
  ]

  return (
    <nav className="nav" aria-label="Navegação principal">
      <div className="nav-inner">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`nav-tab ${screen === tab.id ? 'active' : ''}`}
            aria-current={screen === tab.id ? 'page' : undefined}
            onClick={() => setScreen(tab.id)}
          >
            <div className="nav-icon" style={{ position: 'relative' }}>
              <tab.icon size={22} strokeWidth={1.8} aria-hidden="true" />
              {tab.dot && <span className="nav-dot visible" />}
            </div>
            <span className="nav-label">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
