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

export const skillsService = {
  async getUserSkills(userId?: string): Promise<Skill[]> {
    let query = supabase
      .from('skills')
      .select('*')
      .order('created_at', { ascending: false });

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as Skill[]) || [];
  },

  async addSkill(input: CreateSkillInput, userId?: string): Promise<Skill> {
    const payload = {
      ...input,
      ...(userId ? { user_id: userId } : {}),
    };

    const { data, error } = await supabase
      .from('skills')
      .insert([payload])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Skill;
  },

  async removeSkill(skillId: string): Promise<void> {
    const { error } = await supabase
      .from('skills')
      .delete()
      .eq('id', skillId);

    if (error) throw new Error(error.message);
  },
};

export default skillsService;
