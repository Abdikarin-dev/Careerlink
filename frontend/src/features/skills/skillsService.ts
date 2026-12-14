import { supabase } from '../../lib/supabase';

export type SkillType = 'offered' | 'wanted';
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface Skill {
  id: string;
  user_id?: string;
  name: string;
  category: string;
  level: SkillLevel;
  type: SkillType;
  created_at?: string;
}

export interface CreateSkillInput {
  name: string;
  category: string;
  level: SkillLevel;
  type: SkillType;
}

interface QueryResult {
  data: unknown;
  error: { message: string } | null;
}

interface SkillsQueryBuilder {
  select: (columns: string) => SkillsQueryBuilder;
  order: (column: string, options: { ascending: boolean }) => SkillsQueryBuilder;
  eq: (column: string, value: string) => SkillsQueryBuilder;
  insert: (values: Record<string, unknown>) => SkillsQueryBuilder;
  delete: () => SkillsQueryBuilder;
  single: () => Promise<QueryResult>;
  then: Promise<QueryResult>['then'];
}

interface SupabaseClientLike {
  from: (table: string) => SkillsQueryBuilder;
  auth: {
    getUser: () => Promise<{ data?: { user?: { id?: string } | null } }>;
  };
}

const client = supabase as unknown as SupabaseClientLike;
const skillsTable = () => client.from('skills');

const normalizeSkillLevel = (level: unknown): SkillLevel => {
  if (level === 'Beginner' || level === 'Intermediate' || level === 'Advanced' || level === 'Expert') {
    return level;
  }
  return 'Intermediate';
};

const normalizeSkillType = (type: unknown): SkillType => (type === 'wanted' ? 'wanted' : 'offered');

const normalizeSkill = (row: Record<string, unknown>): Skill => ({
  id: String(row.id ?? ''),
  user_id: typeof row.user_id === 'string' ? row.user_id : undefined,
  name: String(row.name ?? row.title ?? ''),
  category: String(row.category ?? 'General'),
  level: normalizeSkillLevel(row.level),
  type: normalizeSkillType(row.type),
  created_at: typeof row.created_at === 'string' ? row.created_at : undefined,
});

export async function getSkills(type?: SkillType): Promise<Skill[]> {
  let query = skillsTable().select('*').order('created_at', { ascending: false });
  if (type) {
    query = query.eq('type', type);
  }
  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }
  const rows = Array.isArray(data) ? data : [];
  return rows.map((row) => normalizeSkill(row as Record<string, unknown>));
}

export async function createSkill(input: CreateSkillInput): Promise<Skill> {
  const { data: authData } = await client.auth.getUser();
  const payload: Record<string, unknown> = {
    name: input.name.trim(),
    category: input.category.trim(),
    level: input.level,
    type: input.type,
  };
  if (authData?.user?.id) {
    payload.user_id = authData.user.id;
  }
  const { data, error } = await skillsTable().insert(payload).select('*').single();
  if (error) {
    throw new Error(error.message);
  }
  return normalizeSkill(data as Record<string, unknown>);
}

export async function deleteSkill(id: string): Promise<void> {
  const { error } = await skillsTable().delete().eq('id', id);
  if (error) {
    throw new Error(error.message);
  }
}