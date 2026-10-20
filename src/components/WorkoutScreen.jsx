import { useState, useEffect } from 'react'
import { ClipboardList, Flag, Timer, Dumbbell } from 'lucide-react'
import { EXERCISES, calcRecommendedRest, calcE1RM } from '../data/exercises.js'
import { CARDIO_OPTIONS, calcCardioCalories, calcWorkoutCalories, formatCalories, getCardioOption } from '../data/calories.js'

function formatElapsed(ms) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  if (h > 0) return `${h}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  return `${m}:${String(s % 60).padStart(2, '0')}`
}

function isExerciseActive(exercise) {
  return exercise.active !== false
}

function isSetReady(set) {
  return set.weight !== '' && set.weight !== null && set.weight !== undefined && set.weight >= 0 && !!set.reps
}

export default function WorkoutScreen({ activeWorkout, onUpdateWorkout, onFinishWorkout, history, onStartRest }) {
  const [elapsed, setElapsed] = useState(0)
  const [selectedExIdx, setSelectedExIdx] = useState(0)
  const [confirmFinish, setConfirmFinish] = useState(false)
  const [planOpen, setPlanOpen] = useState(false)

  // Elapsed clock
  useEffect(() => {
    if (!activeWorkout) return
    const id = setInterval(() => {
      setElapsed(Date.now() - activeWorkout.startTime)
    }, 1000)
    return () => clearInterval(id)
  }, [activeWorkout?.startTime])

  if (!activeWorkout) return (
    <main className="screen" id="main-content" tabIndex={-1} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <Dumbbell size={40} strokeWidth={1.5} className="muted-icon" aria-hidden="true" />
      <p className="h3" style={{ textAlign: 'center' }}>Nenhum treino ativo</p>
      <p className="caption" style={{ textAlign: 'center' }}>Inicie um treino pela tela Início</p>
    </main>
  )

  const currentExercise = activeWorkout.exercises[selectedExIdx]
  const ex = EXERCISES[currentExercise.exerciseId]
  const currentActive = isExerciseActive(currentExercise)

  const totalVolume = activeWorkout.exercises.reduce((acc, e) =>
    acc + e.sets.filter(s => s.completed).reduce((a, s) => a + (s.weight * s.reps), 0), 0)
  const calories = calcWorkoutCalories(activeWorkout)
  const activeExercisesCount = activeWorkout.exercises.filter(isExerciseActive).length
  const cardio = activeWorkout.cardio ?? { type: '', durationMin: 0 }
  const cardioCalories = calcCardioCalories(cardio)
  const cardioOption = getCardioOption(cardio.type)

  function getExHistory() {
    return history.flatMap(w => w.exercises.filter(e => e.exerciseId === currentExercise.exerciseId))
  }

  function handleCompleteSet(setIdx) {
    if (!currentActive) return
    const set = currentExercise.sets[setIdx]
    if (!isSetReady(set)) return

    const updated = { ...activeWorkout }
    updated.exercises = updated.exercises.map((e, ei) => {
      if (ei !== selectedExIdx) return e
      return {
        ...e,
        sets: e.sets.map((s, si) =>
          si === setIdx ? { ...s, completed: true, timestamp: Date.now() } : s
        ),
      }
    })
    onUpdateWorkout(updated)

    const restDuration = calcRecommendedRest(ex, set.weight, set.reps, getExHistory())
    onStartRest(restDuration, ex.name)
  }

  function handleUpdateSet(setIdx, field, value) {
    if (!currentActive) return
    const updated = { ...activeWorkout }
    updated.exercises = updated.exercises.map((e, ei) => {
      if (ei !== selectedExIdx) return e
      return {
        ...e,
        sets: e.sets.map((s, si) =>
          si === setIdx ? { ...s, [field]: value } : s
        ),
      }
    })
    onUpdateWorkout(updated)
  }

  function addSet() {
    if (!currentActive) return
    const updated = { ...activeWorkout }
    updated.exercises = updated.exercises.map((e, ei) => {
      if (ei !== selectedExIdx) return e
      const lastSet = e.sets[e.sets.length - 1]
      return {
        ...e,
        sets: [...e.sets, { weight: lastSet?.weight ?? 0, reps: lastSet?.reps ?? ex.repRange[0], completed: false }],
      }
    })
    onUpdateWorkout(updated)
  }

  function toggleExercise(exerciseIdx) {
    const updated = { ...activeWorkout }
    updated.exercises = updated.exercises.map((exercise, index) =>
      index === exerciseIdx ? { ...exercise, active: !isExerciseActive(exercise) } : exercise
    )
    onUpdateWorkout(updated)
  }

  function updateCardio(patch) {
    onUpdateWorkout({
      ...activeWorkout,
      cardio: {
        type: cardio.type || '',
        durationMin: cardio.durationMin || 0,
        ...patch,
      },
    })
  }

  function clearCardio() {
    const updated = { ...activeWorkout }
    delete updated.cardio
    onUpdateWorkout(updated)
  }

  function allDone() {
    return activeWorkout.exercises.filter(isExerciseActive).every(e =>
      e.sets.filter(s => s.completed).length >= e.plannedSets
    )
  }

  const exHistory = getExHistory()
  const bestE1RM = exHistory.reduce((best, entry) => {
    const max = Math.max(...(entry.sets ?? []).map(s => calcE1RM(s.weight ?? 0, s.reps ?? 1)))
    return Math.max(best, max)
  }, 0)

  const currentBestE1RM = currentExercise.sets
    .filter(s => s.completed)
    .reduce((best, s) => Math.max(best, calcE1RM(s.weight, s.reps)), 0)
  const isPR = bestE1RM > 0 && currentBestE1RM > bestE1RM

  const categoryColor = {
    push: 'var(--red)',
    pull: 'var(--blue)',
    legs: 'var(--green)',
  }[activeWorkout.category] ?? 'var(--orange)'

  const completedSets = currentExercise.sets.filter(s => s.completed).length

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>

      {/* Sticky header */}
      <div className="workout-header">
        <div>
          <p className="label" style={{ color: 'var(--text-3)' }}>{activeWorkout.dayName}</p>
          <p className="workout-timer">{formatElapsed(elapsed)}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Plan toggle */}
          <button
            className="btn"
            aria-expanded={planOpen}
            onClick={() => setPlanOpen(o => !o)}
            style={{
              background: planOpen ? `${categoryColor}22` : 'var(--surface-2)',
              border: `1px solid ${planOpen ? categoryColor : 'var(--border)'}`,
              borderRadius: 8, padding: '5px 10px',
              color: planOpen ? categoryColor : 'var(--text-2)',
              fontSize: 11, fontWeight: 700,
              fontFamily: 'inherit', cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <ClipboardList size={16} aria-hidden="true" /> Plano
          </button>
          <div style={{ textAlign: 'right' }}>
            <p className="volume-badge">{totalVolume}kg</p>
            <p className="caption">volume</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p className="volume-badge">{formatCalories(calories)}</p>
            <p className="caption">gasto</p>
          </div>
        </div>
      </div>

      {/* Plan overview dropdown */}
      {planOpen && (
        <div style={{
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
          padding: '10px 16px 14px',
        }}>
          {activeWorkout.exercises.map((e, i) => {
            const exInfo = EXERCISES[e.exerciseId]
            const exerciseActive = isExerciseActive(e)
            const done = exerciseActive && e.sets.filter(s => s.completed).length >= e.plannedSets
            const isSelected = i === selectedExIdx
            return (
              <div
                key={i}
                onClick={() => { setSelectedExIdx(i); setPlanOpen(false) }}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setSelectedExIdx(i)
                    setPlanOpen(false)
                  }
                }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  width: '100%', padding: '8px 10px', marginBottom: 4,
                  borderRadius: 10,
                  background: !exerciseActive ? 'rgba(255,255,255,.03)' : isSelected ? `${categoryColor}18` : done ? 'rgba(6,214,160,.06)' : 'var(--surface-2)',
                  border: `1px solid ${!exerciseActive ? 'rgba(255,255,255,.05)' : isSelected ? categoryColor : done ? 'rgba(6,214,160,.25)' : 'var(--border)'}`,
                  cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                  opacity: exerciseActive ? 1 : .55,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 16 }}>{exInfo.emoji}</span>
                  <div>
                    <p style={{
                      fontSize: 13, fontWeight: 600,
                      color: !exerciseActive ? 'var(--text-3)' : isSelected ? categoryColor : done ? 'var(--green)' : 'var(--text)',
                      textDecoration: done || !exerciseActive ? 'line-through' : 'none',
                    }}>
                      {exInfo.name}
                    </p>
                    <p className="caption" style={{ fontSize: 11 }}>
                      {exerciseActive ? `${e.plannedSets} sets · ${e.repRange[0]}–${e.repRange[1]} reps` : 'Pausado neste treino'}
                    </p>
                  </div>
                </div>
                <div className="row gap-8">
                  <span style={{
                    fontSize: 11, fontWeight: 700,
                    color: !exerciseActive ? 'var(--text-3)' : done ? 'var(--green)' : isSelected ? categoryColor : 'var(--text-3)',
                  }}>
                    {!exerciseActive ? 'off' : done ? '✓' : `${e.sets.filter(s => s.completed).length}/${e.plannedSets}`}
                  </span>
                  <button
                    type="button"
                    onClick={(event) => { event.stopPropagation(); toggleExercise(i) }}
                    style={{
                      border: '1px solid var(--border)',
                      background: exerciseActive ? 'rgba(6,214,160,.1)' : 'var(--surface-3)',
                      color: exerciseActive ? 'var(--green)' : 'var(--text-2)',
                      borderRadius: 999,
                      padding: '4px 8px',
                      fontSize: 10,
                      fontWeight: 700,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                    }}
                  >
                    {exerciseActive ? 'Pausar' : 'Ativar'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <main className="screen" id="main-content" tabIndex={-1} style={{ paddingTop: 14 }}>

        {/* Exercise tabs */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
          {activeWorkout.exercises.map((e, i) => {
            const exInfo = EXERCISES[e.exerciseId]
            const exerciseActive = isExerciseActive(e)
            const done = exerciseActive && e.sets.filter(s => s.completed).length >= e.plannedSets
            return (
              <button
                key={i}
                onClick={() => setSelectedExIdx(i)}
                style={{
                  flexShrink: 0,
                  padding: '5px 12px',
                  borderRadius: 999,
                  border: `1.5px solid ${i === selectedExIdx ? categoryColor : 'var(--border)'}`,
                  background: !exerciseActive ? 'rgba(255,255,255,.03)' : i === selectedExIdx ? `${categoryColor}22` : 'var(--surface)',
                  color: !exerciseActive ? 'var(--text-3)' : i === selectedExIdx ? categoryColor : (done ? 'var(--green)' : 'var(--text-2)'),
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  opacity: !exerciseActive || (done && i !== selectedExIdx) ? .6 : 1,
                }}
              >
                {!exerciseActive ? '○ ' : done ? '✓ ' : ''}{exInfo.name}
              </button>
            )
          })}
        </div>

        {/* Exercise card */}
        <div className="card mt-12">

          {/* Header: name + progress */}
          <div className="row-between mb-8">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row gap-8">
                <h1 className="h3" style={{ overflowWrap: 'anywhere' }}>
                  {ex.name}
                </h1>
                {isPR && <span className="tag tag-pr" style={{ flexShrink: 0 }}>PR</span>}
              </div>
              <p className="caption" style={{ marginTop: 4 }}>{ex.muscles.join(' · ')}</p>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 10 }}>
              <span className={`tag tag-${ex.category}`}>{ex.category}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost w-full mb-12"
            style={{
              fontSize: 13,
              borderColor: currentActive ? 'rgba(6,214,160,.35)' : 'rgba(255,59,59,.35)',
              color: currentActive ? 'var(--green)' : 'var(--red)',
            }}
            onClick={() => toggleExercise(selectedExIdx)}
          >
            {currentActive ? 'Pausar exercício' : '○ Ativar exercício'}
          </button>

          {/* Target + history row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: `${categoryColor}15`,
              border: `1px solid ${categoryColor}40`,
              borderRadius: 999, padding: '4px 12px',
            }}>
              <span style={{ fontSize: 11 }}>🎯</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: categoryColor, whiteSpace: 'nowrap' }}>
                {currentActive
                  ? `${currentExercise.plannedSets} sets · ${currentExercise.repRange[0]}–${currentExercise.repRange[1]} reps`
                  : 'Pausado neste treino'}
              </span>
            </div>
            {bestE1RM > 0 && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 5,
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 999, padding: '4px 12px',
              }}>
                <span style={{ fontSize: 11 }}>🏆</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', whiteSpace: 'nowrap' }}>
                  {bestE1RM}kg e1RM
                </span>
              </div>
            )}
          </div>

          {/* Progress bar */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
              <span className="caption" style={{ fontSize: 11 }}>Progresso</span>
              <span className="caption" style={{ fontSize: 11, fontWeight: 700 }}>
                {currentActive ? `${completedSets} / ${currentExercise.plannedSets} sets` : `${activeExercisesCount} ativos`}
              </span>
            </div>
            <div style={{ height: 4, background: 'var(--surface-3)', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: currentActive ? `${Math.min(100, (completedSets / currentExercise.plannedSets) * 100)}%` : '0%',
                background: `linear-gradient(90deg, ${categoryColor}, ${categoryColor}99)`,
                borderRadius: 999,
                transition: 'width .4s ease',
              }} />
            </div>
          </div>

          {/* Cues */}
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 12 }}>
            {ex.cues.map((c, i) => (
              <span key={i} style={{
                fontSize: 11, padding: '3px 8px',
                background: 'var(--surface-2)',
                borderRadius: 6, color: 'var(--text-2)'
              }}>
                {c}
              </span>
            ))}
          </div>

          <div className="sep" />

          {/* Sets header */}
          <div style={{ display: 'grid', gridTemplateColumns: '28px 1fr 1fr 40px', gap: 8, padding: '6px 0', marginBottom: 2 }}>
            <span className="label text-center">SET</span>
            <span className="label text-center">KG</span>
            <span className="label text-center">REPS</span>
            <span />
          </div>

          {/* Sets */}
          {currentExercise.sets.map((set, si) => (
            <SetRow
              key={si}
              setNum={si + 1}
              set={set}
              repRange={ex.repRange}
              isPlanned={si < currentExercise.plannedSets}
              categoryColor={categoryColor}
              onWeightChange={v => handleUpdateSet(si, 'weight', v)}
              onRepsChange={v => handleUpdateSet(si, 'reps', v)}
              onComplete={() => handleCompleteSet(si)}
              disabled={!currentActive}
            />
          ))}

          <button
            className="btn btn-ghost w-full mt-12"
            style={{ fontSize: 13 }}
            onClick={addSet}
            disabled={!currentActive}
          >
            {currentActive ? '+ Set extra' : 'Exercício pausado'}
          </button>
        </div>

        {/* Rest info */}
        <div className="card-2 mt-10" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Timer size={20} aria-hidden="true" />
          <div>
            <p style={{ fontSize: 13, fontWeight: 600 }}>
              Descanso: {ex.rest.recommended}s (até {ex.rest.max}s)
            </p>
            <p className="caption">Denso para hipertrofia e queima de gordura</p>
          </div>
        </div>

        {/* Cardio */}
        <div className="card mt-10">
          <div className="row-between mb-12">
            <div>
              <h2 className="h3">Cardio final</h2>
              <p className="caption mt-8">
                {cardioOption && cardio.durationMin
                  ? `${cardioOption.label} · ${cardio.durationMin}min · ${formatCalories(cardioCalories)}`
                  : 'Opcional depois da musculação'}
              </p>
            </div>
            {!!(cardio.type || cardio.durationMin) && (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ fontSize: 12, padding: '6px 10px' }}
                onClick={clearCardio}
              >
                Limpar
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
            {CARDIO_OPTIONS.map(option => {
              const selected = cardio.type === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => updateCardio({ type: option.id, durationMin: cardio.durationMin || 15 })}
                  style={{
                    minHeight: 38,
                    border: `1px solid ${selected ? 'var(--orange)' : 'var(--border)'}`,
                    borderRadius: 8,
                    background: selected ? 'rgba(255,122,26,.14)' : 'var(--surface-2)',
                    color: selected ? 'var(--orange)' : 'var(--text-2)',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          <div style={{ marginTop: 12 }}>
            <p className="label mb-8">Tempo</p>
            <div style={{ display: 'grid', gridTemplateColumns: '38px 1fr 38px', gap: 8, alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: 0, height: 38 }}
                onClick={() => updateCardio({ durationMin: Math.max(0, (cardio.durationMin || 0) - 5) })}
              >
                −
              </button>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                placeholder="minutos"
                aria-label="Duração do cardio em minutos"
                value={cardio.durationMin || ''}
                onChange={event => updateCardio({ durationMin: Math.max(0, parseInt(event.target.value) || 0) })}
                style={{
                  width: '100%',
                  height: 38,
                  textAlign: 'center',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  color: 'var(--text)',
                  fontFamily: 'inherit',
                  fontSize: 15,
                  fontWeight: 800,
                  outline: 'none',
                }}
              />
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: 0, height: 38 }}
                onClick={() => updateCardio({ durationMin: (cardio.durationMin || 0) + 5, type: cardio.type || CARDIO_OPTIONS[0].id })}
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Finish button */}
        <div style={{ marginTop: 24 }}>
          {confirmFinish && !allDone() ? (
            <div className="card-2" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
              <p style={{ fontSize: 13, fontWeight: 600, textAlign: 'center' }}>
                Ainda há sets incompletos. Finalizar mesmo assim?
              </p>
              <div className="row gap-8 w-full">
                <button
                  className="btn btn-primary w-full"
                  style={{ fontSize: 14 }}
                  onClick={onFinishWorkout}
                >
                  <Flag size={18} aria-hidden="true" /> Finalizar
                </button>
                <button
                  className="btn btn-ghost w-full"
                  style={{ fontSize: 14 }}
                  onClick={() => setConfirmFinish(false)}
                >
                  Voltar
                </button>
              </div>
            </div>
          ) : (
            <button
              className="btn btn-primary w-full"
              style={{ fontSize: 16, padding: '18px', borderRadius: 'var(--r-xl)', opacity: allDone() ? 1 : 0.7 }}
              onClick={() => allDone() ? onFinishWorkout() : setConfirmFinish(true)}
            >
              <Flag size={18} aria-hidden="true" /> Finalizar treino
            </button>
          )}
        </div>
      </main>

    </div>
  )
}

function SetRow({ setNum, set, repRange, isPlanned, categoryColor, onWeightChange, onRepsChange, onComplete, disabled }) {
  return (
    <div className="set-row" style={{
      opacity: disabled ? 0.45 : set.completed ? 0.6 : 1,
      background: set.completed ? 'rgba(6,214,160,.04)' : 'transparent',
    }}>
      <span className="set-num" style={{
        color: isPlanned ? 'var(--text-2)' : 'var(--text-3)',
      }}>
        {setNum}
      </span>

      {/* Weight */}
      <div className="input-group" style={{
        borderColor: set.completed ? 'rgba(6,214,160,.3)' : undefined,
      }}>
        <button className="input-adj" aria-label={`Diminuir carga da série ${setNum}`} onClick={() => onWeightChange(Math.max(0, (set.weight || 0) - 2.5))} disabled={disabled || set.completed}>−</button>
        <input
          type="number"
          aria-label={`Carga em kg da série ${setNum}`}
          inputMode="decimal"
          min="0"
          value={set.weight || ''}
          onChange={e => onWeightChange(parseFloat(e.target.value) || 0)}
          placeholder="0"
          disabled={disabled || set.completed}
        />
        <button className="input-adj" aria-label={`Aumentar carga da série ${setNum}`} onClick={() => onWeightChange((set.weight || 0) + 2.5)} disabled={disabled || set.completed}>+</button>
      </div>

      {/* Reps — show target range as placeholder */}
      <div className="input-group" style={{
        borderColor: set.completed ? 'rgba(6,214,160,.3)' : undefined,
      }}>
        <button className="input-adj" aria-label={`Diminuir repetições da série ${setNum}`} onClick={() => onRepsChange(Math.max(1, (set.reps || repRange[0]) - 1))} disabled={disabled || set.completed}>−</button>
        <input
          type="number"
          aria-label={`Repetições da série ${setNum}`}
          inputMode="numeric"
          min="1"
          value={set.reps || ''}
          onChange={e => onRepsChange(parseInt(e.target.value) || 0)}
          placeholder={`${repRange[0]}`}
          disabled={disabled || set.completed}
        />
        <button className="input-adj" aria-label={`Aumentar repetições da série ${setNum}`} onClick={() => onRepsChange((set.reps || repRange[0]) + 1)} disabled={disabled || set.completed}>+</button>
      </div>

      {/* Complete */}
      <button
        className={`set-check ${set.completed ? 'done' : ''}`}
        onClick={onComplete}
        disabled={disabled || set.completed || !isSetReady(set)}
        style={{ opacity: disabled || !isSetReady(set) ? .3 : 1 }}
        aria-label={`Concluir set ${setNum}`}
      >
        {set.completed ? '✓' : ''}
      </button>
    </div>
  )
}
