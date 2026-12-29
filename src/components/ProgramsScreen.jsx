import { useState } from 'react'
import { House, Dumbbell, Eye, Play, Settings2, Bell, BellOff } from 'lucide-react'
import { getProgramId, PROGRAMS } from '../data/programs.js'
import { calcPlannedWorkoutCalories, formatCalories } from '../data/calories.js'
import WorkoutPreviewModal from './WorkoutPreviewModal.jsx'

const GENDER_LABELS = {
  male:   { icon: '♂', label: 'Masculino', color: '#4cc9f0' },
  female: { icon: '♀', label: 'Feminino',  color: '#c084fc' },
}

const GYM_SPLITS = [
  { id: 'ppl', label: 'PPL' },
  { id: 'upper-lower', label: 'Upper/Lower' },
]

function getWeekLabel(day, gender) {
  if (day.id === 'upper-a') return 'UA'
  if (day.id === 'upper-b') return 'UB'
  if (day.id === 'lower-a') return gender === 'female' ? 'GA' : 'LA'
  if (day.id === 'lower-b') return gender === 'female' ? 'GB' : 'LB'
  if (day.id === 'conditioning') return 'Cond.'
  if (day.id === 'push' || day.id === 'home-push') return 'Push'
  if (day.id === 'pull') return 'Pull'
  if (day.id === 'legs') return gender === 'female' ? 'Glút.' : 'Per.'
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
  gymSplit,
  onChangeGymSplit,
  onStartWorkout,
  onChangeTrainingMode,
  onChangeGender,
  restNotificationsEnabled,
  onEnableRestNotifications,
  onDisableRestNotifications,
  workoutReminderEnabled,
  workoutReminderTime,
  onEnableWorkoutReminder,
  onDisableWorkoutReminder,
  onChangeWorkoutReminderTime,
}) {
  const program = PROGRAMS[programId] ?? PROGRAMS[getProgramId(trainingMode, gender, gymSplit)]
  const [previewDay, setPreviewDay] = useState(null)
  const genderInfo = GENDER_LABELS[gender] ?? GENDER_LABELS.male
  const notificationsSupported = typeof window !== 'undefined' && 'Notification' in window
  const notificationPermission = notificationsSupported ? Notification.permission : 'unsupported'
  const notificationsEnabled = restNotificationsEnabled && notificationPermission === 'granted'
  const workoutReminderIsEnabled = workoutReminderEnabled && notificationPermission === 'granted'
  const [notificationMessage, setNotificationMessage] = useState('')
  const [workoutReminderMessage, setWorkoutReminderMessage] = useState('')
  const weeklyPlan = [1, 2, 3, 4, 5, 6, 0].map(dow => program.days[program.workoutDays.indexOf(dow)])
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

      <section className="program-mode mt-16" aria-label="Local de treino">
        <p className="label mb-8">Local de treino</p>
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

      {!isHomeProgram && (
        <section className="program-mode mt-16" aria-labelledby="gym-split-label">
          <p className="label mb-8" id="gym-split-label">Divisão de treino</p>
          <div className="segmented-control">
            {GYM_SPLITS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={`segment ${gymSplit === id ? 'active' : ''}`}
                aria-pressed={gymSplit === id}
                onClick={() => onChangeGymSplit(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="caption mt-8">
            2–3 séries por exercício. Use uma carga desafiadora e aumente aos poucos quando atingir o topo da faixa em todas as séries com boa técnica.
          </p>
        </section>
      )}

      <section className="program-mode mt-16" aria-labelledby="rest-notifications-label">
        <p className="label mb-8" id="rest-notifications-label">Alertas do descanso</p>
        <div className="row-between" style={{ gap: 12 }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 600 }}>
              {notificationsEnabled ? 'Notificações ativadas' : 'Avisar quando o descanso acabar'}
            </p>
            <p className="caption mt-8">
              {notificationPermission === 'unsupported'
                ? 'Este navegador não oferece notificações do sistema.'
                : notificationPermission === 'denied'
                  ? 'A permissão foi bloqueada. Altere-a nas configurações do navegador.'
                  : 'Mostra um alerta do sistema se o app estiver em segundo plano.'}
            </p>
          </div>
          {notificationsEnabled ? (
            <button
              className="btn btn-ghost"
              style={{ fontSize: 12, padding: '8px 12px', flexShrink: 0 }}
              onClick={onDisableRestNotifications}
            >
              <BellOff size={16} aria-hidden="true" /> Desativar
            </button>
          ) : (
            <button
              className="btn btn-ghost"
              style={{ fontSize: 12, padding: '8px 12px', flexShrink: 0 }}
              disabled={!notificationsSupported || notificationPermission === 'denied'}
              onClick={async () => {
                const enabled = await onEnableRestNotifications()
                setNotificationMessage(enabled ? '' : 'Não foi possível ativar as notificações.')
              }}
            >
              <Bell size={16} aria-hidden="true" /> Ativar
            </button>
          )}
        </div>
        {notificationMessage && <p className="caption mt-8" role="status">{notificationMessage}</p>}
      </section>

      <section className="program-mode mt-16" aria-labelledby="workout-reminder-label">
        <p className="label mb-8" id="workout-reminder-label">Lembrete para finalizar</p>
        <div className="row-between" style={{ gap: 12 }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 600 }}>
              {workoutReminderIsEnabled ? 'Lembrete diário ativado' : 'Lembrar de finalizar o treino'}
            </p>
            <p className="caption mt-8">
              {notificationPermission === 'unsupported'
                ? 'Este navegador não oferece notificações do sistema.'
                : notificationPermission === 'denied'
                  ? 'A permissão foi bloqueada. Altere-a nas configurações do navegador.'
                  : 'Avisa uma vez no dia se um treino iniciado hoje continuar aberto.'}
            </p>
          </div>
          {workoutReminderIsEnabled ? (
            <button
              className="btn btn-ghost"
              style={{ fontSize: 12, padding: '8px 12px', flexShrink: 0 }}
              onClick={onDisableWorkoutReminder}
            >
              <BellOff size={16} aria-hidden="true" /> Desativar
            </button>
          ) : (
            <button
              className="btn btn-ghost"
              style={{ fontSize: 12, padding: '8px 12px', flexShrink: 0 }}
              disabled={!notificationsSupported || notificationPermission === 'denied'}
              onClick={async () => {
                const enabled = await onEnableWorkoutReminder()
                setWorkoutReminderMessage(enabled ? '' : 'Não foi possível ativar o lembrete.')
              }}
            >
              <Bell size={16} aria-hidden="true" /> Ativar
            </button>
          )}
        </div>
        <label className="caption mt-12" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          Horário do lembrete
          <input
            type="time"
            value={workoutReminderTime}
            onChange={event => onChangeWorkoutReminderTime(event.target.value)}
            aria-label="Horário do lembrete para finalizar o treino"
            style={{
              marginLeft: 'auto',
              padding: '8px 10px',
              color: 'var(--text)',
              background: 'var(--surface-2)',
              border: '1px solid var(--border-2)',
              borderRadius: 8,
              font: 'inherit',
              colorScheme: 'dark',
            }}
          />
        </label>
        {workoutReminderMessage && <p className="caption mt-8" role="status">{workoutReminderMessage}</p>}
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
          onStart={onStartWorkout}
        />
      )}

      <section className="weekly-schedule mt-24">
        <p className="label mb-8">Semana sugerida</p>
        <div style={{ display: 'flex', gap: 6 }}>
          {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d, i) => {
            const day = weeklyPlan[i]
            const dayLabel = day ? getWeekLabel(day, gender) : '–'
            return (
              <div key={d} style={{ flex: 1, textAlign: 'center' }}>
                <p style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 4 }}>{d}</p>
                <div title={day?.name ?? 'Descanso'} style={{
                  height: 28, borderRadius: 6,
                  background: day ? 'var(--surface-3)' : 'var(--surface)',
                  color: day ? 'var(--text)' : 'var(--text-3)',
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
          O Início sugere a próxima sessão da sequência nos dias de treino.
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
