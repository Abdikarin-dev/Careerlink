import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/Button'
import { Loading } from '../../components/Loading'
import { Icon } from '../../components/Icon'
import type { IconName } from '../../components/Icon'
import { createSkill, deleteSkill, getCatalog, getSkills } from './skillsService'
import type { CatalogSkill, Skill, SkillLevel, SkillType } from './skillsService'

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced']

const LEVEL_BADGE: Record<SkillLevel, string> = {
  Beginner: 'badge',
  Intermediate: 'badge badge-info',
  Advanced: 'badge badge-primary',
}

function errorText(err: unknown) {
  return err instanceof Error ? err.message : 'Something went wrong, please try again.'
}

interface SkillListProps {
  title: string
  hint: string
  icon: IconName
  tone: 'indigo' | 'green'
  skills: Skill[]
  onRemove: (skill: Skill) => void
}

function SkillList({ title, hint, icon, tone, skills, onRemove }: SkillListProps) {
  return (
    <section className="card skill-column">
      <div className="skill-column-header">
        <span className={`icon-circle tone-${tone}`}>
          <Icon name={icon} size={18} />
        </span>
        <div>
          <h2>{title}</h2>
          <p>{hint}</p>
        </div>
        <span className="count-pill">{skills.length}</span>
      </div>

      {skills.length === 0 ? (
        <p className="skill-empty">Nothing here yet. Add one with the form above.</p>
      ) : (
        <ul className="skill-list">
          {skills.map((skill) => (
            <li key={skill.id} className={`skill-item skill-item-${tone}`}>
              <div className="skill-item-text">
                <p className="skill-name">{skill.name}</p>
                <p className="skill-category">{skill.category}</p>
              </div>
              <span className={LEVEL_BADGE[skill.level] ?? 'badge'}>{skill.level}</span>
              <button
                type="button"
                className="icon-btn icon-btn-danger"
                onClick={() => onRemove(skill)}
                aria-label={`Remove ${skill.name}`}
                title={`Remove ${skill.name}`}
              >
                <Icon name="x" size={16} />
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
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Skills</h1>
          <p>Add what you can teach and what you want to learn. We use them to find your matches.</p>
        </div>
      </div>

      <form className="card skill-form" onSubmit={handleAdd} noValidate>
        <div className="skill-form-top">
          <h2>Add a skill</h2>
          <div className="tabs tabs-sm" role="group" aria-label="Skill type">
            <button
              type="button"
              className={type === 'offered' ? 'tab active' : 'tab'}
              aria-pressed={type === 'offered'}
              onClick={() => setType('offered')}
            >
              <Icon name="sparkles" size={15} />I can teach it
            </button>
            <button
              type="button"
              className={type === 'wanted' ? 'tab active' : 'tab'}
              aria-pressed={type === 'wanted'}
              onClick={() => setType('wanted')}
            >
              <Icon name="search" size={15} />I want to learn it
            </button>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="skill-form-fields">
          <label className="field">
            <span>Skill name</span>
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

          <label className="field">
            <span>Category</span>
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

          <label className="field">
            <span>Level</span>
            <select value={level} onChange={(e) => setLevel(e.target.value as SkillLevel)}>
              {LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <Button type="submit" isLoading={submitting} icon="plus" className="skill-form-submit">
            Add skill
          </Button>
        </div>
      </form>

      <div className="skills-grid">
        <SkillList
          title="Skills I offer"
          hint="Things you can teach other students."
          icon="sparkles"
          tone="indigo"
          skills={offered}
          onRemove={handleRemove}
        />
        <SkillList
          title="Skills I want"
          hint="Things you'd like to learn from peers."
          icon="search"
          tone="green"
          skills={wanted}
          onRemove={handleRemove}
        />
      </div>
    </section>
  )
}

export default SkillsPage
