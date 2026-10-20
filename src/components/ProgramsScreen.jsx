import { useState } from 'react'
import { House, Dumbbell, Eye, Play, Settings2 } from 'lucide-react'
import { PROGRAMS } from '../data/programs.js'
import { calcPlannedWorkoutCalories, formatCalories } from '../data/calories.js'
import WorkoutPreviewModal from './WorkoutPreviewModal.jsx'

const GENDER_LABELS = {
  male:   { icon: '♂', label: 'Masculino', color: '#4cc9f0' },
  female: { icon: '♀', label: 'Feminino',  color: '#c084fc' },
}

function getWeekLabel(day, gender) {
  if (day.id === 'push' || day.id === 'home-push') return 'P'
  if (day.id === 'pull') return 'Pu'
  if (day.id === 'legs') return gender === 'female' ? 'G' : 'L'
  if (day.id === 'home-pull') return 'Bar'
  if (day.id === 'home-legs') return 'Per'
  if (day.id === 'home-core') return 'Core'
  if (day.id === 'home-full') return 'Full'
  return day.name.slice(0, 4)
}

export default function ProgramsScreen({
  programId,
  gender,
  trainingMode,
  onStartWorkout,
  onChangeTrainingMode,
  onChangeGender,
}) {
  const program = PROGRAMS[programId] ?? PROGRAMS['lv-ppl']
  const [previewDay, setPreviewDay] = useState(null)
  const genderInfo = GENDER_LABELS[gender] ?? GENDER_LABELS.male
  const weeklyPlan = [
    ...Array.from({ length: 5 }, (_, i) => getWeekLabel(program.days[i % program.days.length], gender)),
    '–',
    '–',
  ]
  const isHomeProgram = trainingMode === 'home'

  return (
    <main className="screen programs-screen animate-in" id="main-content" tabIndex={-1}>
      <div style={{ paddingTop: 8 }}>
        <div className="program-heading" style={{ marginBottom: 12 }}>
          <div>
            <h1 className="h2">{program.name}</h1>
            <p className="caption mt-8">{program.description}</p>
          </div>
          {/* Profile chip */}
          <button
            className="profile-button"
            onClick={onChangeGender}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: `${genderInfo.color}15`,
              border: `1px solid ${genderInfo.color}44`,
              borderRadius: 999, padding: '6px 12px',
              color: genderInfo.color,
              fontSize: 12, fontWeight: 700, fontFamily: 'inherit',
              cursor: 'pointer', flexShrink: 0,
            }}
          >
            <Settings2 size={16} aria-hidden="true" /> {genderInfo.label}
          </button>
        </div>
      </div>

      <div className="program-summary mt-16">
        <div className="row gap-12">
          {isHomeProgram ? <House size={24} aria-hidden="true" /> : <Dumbbell size={24} aria-hidden="true" />}
          <div>
            <p style={{ fontSize: 14, fontWeight: 700 }}>
              {isHomeProgram ? 'Casa: Barra + Calistenia' : 'Foco Massa + Queima'}
            </p>
            <p className="caption mt-8">
              {isHomeProgram
                ? 'Costas na barra fixa, empurrar, pernas e core com peso corporal para manter hipertrofia e gasto calórico sem academia.'
                : gender === 'female'
                ? 'Glúteos e membros superiores com reps moderadas, descanso curto e volume suficiente para definição.'
                : 'Reps de hipertrofia, descanso controlado e volume semanal para ganhar massa sem perder densidade.'}
            </p>
          </div>
        </div>
      </div>

      <section className="program-mode mt-24" aria-label="Local de treino">
        <p className="label mb-8">Módulo de treino</p>
        <div className="segmented-control">
          {[
            { id: 'gym', label: 'Academia', icon: Dumbbell },
            { id: 'home', label: 'Casa', icon: House },
          ].map(mode => {
            const active = trainingMode === mode.id
            return (
              <button
                key={mode.id}
                type="button"
                className={`segment ${active ? 'active' : ''}`}
                aria-pressed={active}
                style={{ fontSize: 13 }}
                onClick={() => onChangeTrainingMode(mode.id)}
              >
                <mode.icon size={18} aria-hidden="true" /> {mode.label}
              </button>
            )
          })}
        </div>
      </section>

      <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {program.days.map(day => (
          <DayCard
            key={day.id}
            day={day}
            onPreview={() => setPreviewDay(day)}
            onStart={() => onStartWorkout(day)}
          />
        ))}
      </div>

      {previewDay && (
        <WorkoutPreviewModal
          day={previewDay}
          onClose={() => setPreviewDay(null)}
          onStart={(day) => { setPreviewDay(null); onStartWorkout(day) }}
        />
      )}

      <section className="weekly-schedule mt-24">
        <p className="label mb-8">Estrutura semanal</p>
        <div style={{ display: 'flex', gap: 6 }}>
          {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d, i) => {
            const dayLabel = weeklyPlan[i]
            const isWorkout = dayLabel !== '–'
            return (
              <div key={d} style={{ flex: 1, textAlign: 'center' }}>
                <p style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 4 }}>{d}</p>
                <div style={{
                  height: 28, borderRadius: 6,
                  background: isWorkout ? 'var(--surface-3)' : 'var(--surface)',
                  color: isWorkout ? 'var(--text)' : 'var(--text-3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700,
                }}>
                  {dayLabel}
                </div>
              </div>
            )
          })}
        </div>
        <p className="caption mt-12">
          Seg–Sex = {weeklyPlan.slice(0, 5).join(' / ')} · fim de semana = descanso
        </p>
      </section>

      {/* Change gender */}
      <div className="profile-summary mt-24">
        <div className="row-between">
          <div>
            <p style={{ fontSize: 13, fontWeight: 600 }}>Perfil de treino</p>
            <p className="caption">{genderInfo.icon} {genderInfo.label} · {program.name}</p>
          </div>
          <button
            className="btn btn-ghost"
            style={{ fontSize: 12, padding: '6px 14px' }}
            onClick={onChangeGender}
          >
            Trocar
          </button>
        </div>
      </div>
    </main>
  )
}

function DayCard({ day, onPreview, onStart }) {
  const totalSets = day.exercises.reduce((a, e) => a + e.sets, 0)
  const calories = calcPlannedWorkoutCalories(day)

  return (
    <article className="card program-day">
      <div className="row-between" style={{ marginBottom: 12 }}>
        <div>
          <span className={`tag tag-${day.category}`}>{day.name}</span>
          <p className="h3" style={{ marginTop: 6 }}>{day.subtitle}</p>
          <p className="caption mt-8">{day.exercises.length} exercícios · {totalSets} sets · {formatCalories(calories)}</p>
        </div>
        <Dumbbell size={24} className="muted-icon" aria-hidden="true" />
      </div>

      <div className="row gap-8">
        <button className="btn btn-ghost w-full" style={{ fontSize: 13 }} onClick={onPreview}>
          <Eye size={18} aria-hidden="true" /> Ver treino
        </button>
        <button className="btn btn-primary w-full" style={{ fontSize: 13 }} onClick={onStart}>
          <Play size={18} aria-hidden="true" /> Iniciar
        </button>
      </div>
    </article>
  )
}
