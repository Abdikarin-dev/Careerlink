import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/Button'
import { Loading } from '../../components/Loading'
import { createSkill, deleteSkill, getCatalog, getSkills } from './skillsService'
import type { CatalogSkill, Skill, SkillLevel, SkillType } from './skillsService'

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced']

function errorText(err: unknown) {
  return err instanceof Error ? err.message : 'Something went wrong, please try again.'
}

interface SkillListProps {
  title: string
  hint: string
  skills: Skill[]
  onRemove: (skill: Skill) => void
}

function SkillList({ title, hint, skills, onRemove }: SkillListProps) {
  return (
    <section className="session-card">
      <div className="session-card-header">
        <h3>{title}</h3>
        <span className="status-badge status-scheduled">{skills.length}</span>
      </div>
      <p className="session-meta">{hint}</p>

      {skills.length === 0 ? (
        <p className="skill-empty">Nothing here yet. Add one above.</p>
      ) : (
        <ul className="skill-list">
          {skills.map((skill) => (
            <li key={skill.id} className="skill-item">
              <div>
                <p className="skill-name">{skill.name}</p>
                <p className="session-meta">
                  {skill.category} · {skill.level}
                </p>
              </div>
              <button
                type="button"
                className="skill-remove"
                onClick={() => onRemove(skill)}
                aria-label={`Remove ${skill.name}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [catalog, setCatalog] = useState<CatalogSkill[]>([])
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState<SkillLevel>('Intermediate')
  const [type, setType] = useState<SkillType>('offered')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    try {
      const [mySkills, catalogSkills] = await Promise.all([getSkills(), getCatalog()])
      setSkills(mySkills)
      setCatalog(catalogSkills)
      setError('')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const categories = useMemo(
    () => [...new Set(catalog.map((skill) => skill.category))].sort(),
    [catalog],
  )

  function handleNameChange(value: string) {
    setName(value)
    // picking a known skill fills in its category
    const known = catalog.find((skill) => skill.name.toLowerCase() === value.trim().toLowerCase())
    if (known) setCategory(known.category)
  }

  async function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Enter a skill name.')
      return
    }

    setSubmitting(true)
    try {
      const created = await createSkill({
        name: name.trim(),
        category: category.trim() || 'General',
        level,
        type,
      })
      setSkills((prev) => [created, ...prev])
      setName('')
      setCategory('')
      // a new skill may have been added to the catalog
      setCatalog(await getCatalog())
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRemove(skill: Skill) {
    setError('')
    try {
      await deleteSkill(skill.id)
      setSkills((prev) => prev.filter((item) => item.id !== skill.id))
    } catch (err) {
      setError(errorText(err))
    }
  }

  if (loading) return <Loading label="Loading skills..." />

  const offered = skills.filter((skill) => skill.type === 'offered')
  const wanted = skills.filter((skill) => skill.type === 'wanted')

  return (
    <section className="sessions-page">
      <div className="page-header">
        <div>
          <h1>Skills</h1>
          <p>Add what you can teach and what you want to learn. We use them to find your matches.</p>
        </div>
      </div>

      <form className="session-form" onSubmit={handleAdd} noValidate>
        <h3>Add a skill</h3>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-grid">
          <label>
            Skill name
            <input
              type="text"
              list="skill-catalog"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="React, Python, Public speaking..."
            />
            <datalist id="skill-catalog">
              {catalog.map((skill) => (
                <option key={skill.id} value={skill.name} />
              ))}
            </datalist>
          </label>

          <label>
            Category
            <input
              type="text"
              list="skill-categories"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Programming"
            />
            <datalist id="skill-categories">
              {categories.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </label>

          <label>
            Level
            <select value={level} onChange={(e) => setLevel(e.target.value as SkillLevel)}>
              {LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            Type
            <select value={type} onChange={(e) => setType(e.target.value as SkillType)}>
              <option value="offered">I can teach it (offered)</option>
              <option value="wanted">I want to learn it (wanted)</option>
            </select>
          </label>
        </div>

        <div className="form-actions">
          <Button type="submit" isLoading={submitting}>
            Add skill
          </Button>
        </div>
      </form>

      <div className="skills-grid">
        <SkillList
          title="Skills I offer"
          hint="Things you can teach other students."
          skills={offered}
          onRemove={handleRemove}
        />
        <SkillList
          title="Skills I want"
          hint="Things you'd like to learn from peers."
          skills={wanted}
          onRemove={handleRemove}
        />
      </div>
    </section>
  )
}

export default SkillsPage
