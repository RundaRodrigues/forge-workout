import { useState } from 'react'
import { ArrowRight, Check, Dumbbell } from 'lucide-react'

const OPTIONS = [
  { id: 'male', label: 'Masculino', program: 'Hipertrofia e condicionamento', desc: 'PPL ou Upper/Lower com baixo volume e progressão de carga.' },
  { id: 'female', label: 'Feminino', program: 'Glúteos e hipertrofia', desc: 'PPL ou Upper/Lower com ênfase em glúteos e baixo volume.' },
]

export default function GenderSelectScreen({ onSelect }) {
  const [selected, setSelected] = useState(null)
  return (
    <main className="profile-screen" id="main-content" tabIndex={-1}>
      <header className="profile-header">
        <p className="forge-wordmark" translate="no">FORGE<span /></p>
        <Dumbbell size={28} strokeWidth={1.5} aria-hidden="true" />
      </header>
      <div className="profile-content">
        <p className="label">Seu treino começa aqui</p>
        <h1>Escolha seu perfil.</h1>
        <div className="profile-options" role="group" aria-label="Perfil de treino">
          {OPTIONS.map(option => (
            <button key={option.id} className={`profile-option ${selected === option.id ? 'selected' : ''}`} aria-pressed={selected === option.id} onClick={() => setSelected(option.id)}>
              <span className="profile-option-title">{option.label}<span className="profile-check">{selected === option.id && <Check size={16} aria-hidden="true" />}</span></span>
              <span className="profile-option-goal">{option.program}</span>
              <span className="caption">{option.desc}</span>
            </button>
          ))}
        </div>
        <button className="btn btn-primary w-full mt-24" disabled={!selected} onClick={() => selected && onSelect(selected)}>
          Começar <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </main>
  )
}
