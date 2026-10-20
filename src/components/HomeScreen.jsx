import { useState } from 'react'
import { ArrowRight, Play, Eye, Dumbbell, Moon, Flame, Check } from 'lucide-react'
import { PROGRAMS, getTodaySchedule } from '../data/programs.js'
import { EXERCISES } from '../data/exercises.js'
import { calcPlannedWorkoutCalories, calcWorkoutCalories, formatCalories } from '../data/calories.js'
import WorkoutPreviewModal from './WorkoutPreviewModal.jsx'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Bom dia'
  if (h < 18) return 'Boa tarde'
  return 'Boa noite'
}

const DOW_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export default function HomeScreen({ history, activeWorkout, programId, onStartWorkout, setScreen, driveSync }) {
  const [previewDay, setPreviewDay] = useState(null)
  const today = getTodaySchedule(programId, history)
  const isRestDay = !today
  const dow = new Date().getDay()

  // Last 7 days workout status
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key = d.toDateString()
    const worked = history.some(h => new Date(h.endTime).toDateString() === key)
    const isToday = d.toDateString() === new Date().toDateString()
    return { label: DOW_LABELS[d.getDay()], worked, isToday }
  })

  // Stats
  const thisWeekStart = new Date()
  thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay())
  thisWeekStart.setHours(0, 0, 0, 0)
  const weekWorkouts = history.filter(h => new Date(h.endTime) >= thisWeekStart)
  const totalSets = weekWorkouts.reduce((acc, w) =>
    acc + w.exercises.reduce((a, e) => a + e.sets.filter(s => s.completed).length, 0), 0)
  const totalVolume = weekWorkouts.reduce((acc, w) =>
    acc + w.exercises.reduce((a, e) =>
      a + e.sets.filter(s => s.completed).reduce((x, s) => x + (s.weight * s.reps), 0), 0), 0)
  const weekCalories = weekWorkouts.reduce((acc, workout) => acc + calcWorkoutCalories(workout), 0)

  const recentWorkouts = history.slice(-3).reverse()
  const todayCalories = calcPlannedWorkoutCalories(today)

  return (
    <>
    <main className="screen home-screen animate-in" id="main-content" tabIndex={-1}>
      {/* Header */}
      <div className="home-heading">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <div><p className="forge-wordmark" translate="no">FORGE<span /></p><p className="caption mt-8">{getGreeting()}</p></div>
          {driveSync}
        </div>
        <h1 className="h1">
          {activeWorkout
            ? 'Treino em andamento'
            : isRestDay
              ? 'Dia de descanso'
              : <>Hoje é dia de <span className="text-grad">{today.name}</span></>
          }
        </h1>
      </div>

      {/* Week strip */}
      <div className="week-strip mt-16">
        {last7.map((day, i) => (
          <div className="week-day" key={i}>
            <span className="week-day-label">{day.label}</span>
            <div className={`week-day-dot ${day.worked ? 'done' : ''} ${day.isToday && !day.worked ? 'today' : ''}`}>
              {day.worked ? <Check size={16} aria-hidden="true" /> : day.isToday ? <span className="today-mark" /> : ''}
            </div>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="stat-grid home-stats mt-16">
        <div className="stat-box">
          <div className="stat-value grad">{weekWorkouts.length}</div>
          <div className="label">Treinos na semana</div>
        </div>
        <div className="stat-box">
          <div className="stat-value grad">{totalSets}</div>
          <div className="label">Séries concluídas</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ fontSize: 20 }}>
            {totalVolume >= 1000
              ? `${(totalVolume / 1000).toFixed(1)}t`
              : `${totalVolume}kg`}
          </div>
          <div className="label">Volume semanal</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{weekCalories}</div>
          <div className="label">Kcal semanais</div>
        </div>
      </div>

      {/* Today's workout card */}
      {activeWorkout ? (
        <section className="card today-workout mt-16">
          <div className="row-between">
            <div>
              <p className="label">EM ANDAMENTO</p>
              <p className="h3" style={{ marginTop: 4 }}>{activeWorkout.dayName}</p>
            </div>
            <Flame size={28} aria-hidden="true" />
          </div>
          <button
            className="btn btn-primary w-full mt-12"
            onClick={() => setScreen('workout')}
          >
            Continuar treino <ArrowRight size={18} aria-hidden="true" />
          </button>
        </section>
      ) : isRestDay ? (
        <div className="card today-workout mt-16">
          <div className="text-center" style={{ padding: '12px 0' }}>
            <Moon size={32} style={{ marginBottom: 12 }} aria-hidden="true" />
            <p className="h3">Recuperação ativa</p>
            <p className="caption mt-8">O músculo cresce no descanso. Aproveite.</p>
          </div>
          <button className="btn btn-ghost w-full mt-12" onClick={() => onStartWorkout(null)}>
            Treino personalizado
          </button>
        </div>
      ) : (
        <section className="card today-workout mt-16">
          <div className="row-between mb-12">
            <div>
              <span className={`tag tag-${today.category}`}>{today.name}</span>
              <p className="h3" style={{ marginTop: 6 }}>{today.subtitle}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p className="caption">{today.exercises.length} exercícios</p>
              <p className="caption">
                {today.exercises.reduce((a, e) => a + e.sets, 0)} sets
              </p>
              <p className="caption">{formatCalories(todayCalories)}</p>
            </div>
          </div>

          {today.exercises.slice(0, 3).map(({ exerciseId, sets, repRange }) => {
            const ex = EXERCISES[exerciseId]
            return (
              <div key={exerciseId} className="row gap-8" style={{ marginBottom: 8 }}>
                <Dumbbell size={16} className="muted-icon" aria-hidden="true" />
                <span style={{ fontSize: 13, flex: 1 }}>{ex.name}</span>
                <span className="caption" style={{ whiteSpace: 'nowrap' }}>{sets}×{repRange[0]}–{repRange[1]}</span>
              </div>
            )
          })}
          {today.exercises.length > 3 && (
            <p className="caption" style={{ marginTop: 4, opacity: .5 }}>
              +{today.exercises.length - 3} mais
            </p>
          )}

          <div className="row gap-8 mt-16">
            <button
              className="btn btn-ghost w-full"
              onClick={() => setPreviewDay(today)}
            >
              <Eye size={18} aria-hidden="true" /> Ver treino
            </button>
            <button
              className="btn btn-primary w-full"
              onClick={() => onStartWorkout(today)}
            >
              <Play size={18} aria-hidden="true" /> Iniciar
            </button>
          </div>
        </section>
      )}

      {/* Recent workouts */}
      {recentWorkouts.length > 0 && (
        <>
          <div className="row-between mt-24 mb-12">
            <h2 className="h3">Últimos treinos</h2>
            <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setScreen('history')}>
              Ver todos
            </button>
          </div>
          {recentWorkouts.map((w, i) => {
            const dur = Math.round((w.endTime - w.startTime) / 60000)
            const vol = w.exercises.reduce((a, e) =>
              a + e.sets.filter(s => s.completed).reduce((x, s) => x + (s.weight * s.reps), 0), 0)
            const calories = calcWorkoutCalories(w)
            return (
              <div className="history-card" key={i} style={{ marginBottom: 8 }}>
                <div className="history-header">
                  <div>
                    <span className={`tag tag-${w.category}`}>{w.dayName}</span>
                    <p className="caption mt-8">
                      {new Date(w.endTime).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: 13, fontWeight: 700 }}>{dur}min</p>
                    <p className="caption" style={{ whiteSpace: 'nowrap' }}>{formatCalories(calories)} · {vol}kg</p>
                  </div>
                </div>
              </div>
            )
          })}
        </>
      )}
    </main>

    {previewDay && (
      <WorkoutPreviewModal
        day={previewDay}
        onClose={() => setPreviewDay(null)}
        onStart={(day) => { setPreviewDay(null); onStartWorkout(day) }}
      />
    )}
    </>
  )
}
