import { supabase } from '../../lib/supabase'
import type { ProficiencyLevel } from '../../lib/supabase'

export type SkillType = 'offered' | 'wanted'
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced'

// One of the current user's skills (a row of user_skills joined with the skills catalog)
export interface Skill {
  id: string
  skillId: string
  name: string
  category: string
  level: SkillLevel
  type: SkillType
}

export interface CatalogSkill {
  id: string
  name: string
  category: string
}

export interface CreateSkillInput {
  name: string
  category: string
  level: SkillLevel
  type: SkillType
}

const LEVEL_TO_DB: Record<SkillLevel, ProficiencyLevel> = {
  Beginner: 'beginner',
  Intermediate: 'intermediate',
  Advanced: 'advanced',
}

const LEVEL_FROM_DB: Record<ProficiencyLevel, SkillLevel> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

async function getUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) throw new Error('You need to be logged in.')
  return data.user.id
}

export async function getCatalog(): Promise<CatalogSkill[]> {
  const { data, error } = await supabase.from('skills').select('id, name, category').order('name')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function getSkills(type?: SkillType): Promise<Skill[]> {
  const userId = await getUserId()

  let query = supabase
    .from('user_skills')
    .select('id, skill_id, skill_type, proficiency')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (type) query = query.eq('skill_type', type)

  const { data: rows, error } = await query
  if (error) throw new Error(error.message)
  if (!rows || rows.length === 0) return []

  const { data: catalog, error: catalogError } = await supabase
    .from('skills')
    .select('id, name, category')
    .in(
      'id',
      rows.map((row) => row.skill_id),
    )
  if (catalogError) throw new Error(catalogError.message)

  return rows.map((row) => {
    const skill = catalog?.find((c) => c.id === row.skill_id)
    return {
      id: row.id,
      skillId: row.skill_id,
      name: skill?.name ?? 'Unknown skill',
      category: skill?.category ?? 'General',
      level: LEVEL_FROM_DB[row.proficiency],
      type: row.skill_type,
    }
  })
}

// Reuse the catalog skill if it already exists (case-insensitive), otherwise add it.
// Sharing catalog rows is what lets the matching algorithm connect students.
async function findOrCreateCatalogSkill(name: string, category: string): Promise<CatalogSkill> {
  const { data: existing, error } = await supabase
    .from('skills')
    .select('id, name, category')
    .ilike('name', name)
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(error.message)
  if (existing) return existing

  const { data: created, error: insertError } = await supabase
    .from('skills')
    .insert({ name, category })
    .select('id, name, category')
    .single()
  if (insertError) throw new Error(insertError.message)
  return created
}

export async function createSkill(input: CreateSkillInput): Promise<Skill> {
  const userId = await getUserId()
  const catalogSkill = await findOrCreateCatalogSkill(input.name.trim(), input.category.trim())

  const { data, error } = await supabase
    .from('user_skills')
    .insert({
      user_id: userId,
      skill_id: catalogSkill.id,
      skill_type: input.type,
      proficiency: LEVEL_TO_DB[input.level],
    })
    .select('id')
    .single()

  if (error) {
    // unique (user_id, skill_id, skill_type)
    if (error.code === '23505') {
      throw new Error(`You already have "${catalogSkill.name}" in your ${input.type} skills.`)
    }
    throw new Error(error.message)
  }

  return {
    id: data.id,
    skillId: catalogSkill.id,
    name: catalogSkill.name,
    category: catalogSkill.category,
    level: input.level,
    type: input.type,
  }
}

export async function deleteSkill(id: string): Promise<void> {
  const { error } = await supabase.from('user_skills').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
