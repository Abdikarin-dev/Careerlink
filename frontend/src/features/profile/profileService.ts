import { supabase } from '../../lib/supabase';

export interface StudentProfile {
  id: string;
  full_name: string;
  email: string;
  university?: string;
  department?: string;
  graduation_year?: number;
  bio?: string;
  avatar_url?: string;
  updated_at?: string;
}

export interface UpdateProfileInput {
  full_name?: string;
  university?: string;
  department?: string;
  graduation_year?: number;
  bio?: string;
  avatar_url?: string;
}

export const profileService = {
  async getProfile(userId: string): Promise<StudentProfile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(error.message);
    }

    return data as StudentProfile;
  },

  async getCurrentUserProfile(): Promise<StudentProfile | null> {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return null;
    return this.getProfile(user.id);
  },

  async updateProfile(
    userId: string,
    updates: UpdateProfileInput
  ): Promise<StudentProfile> {
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as StudentProfile;
  },
};

export default profileService;

export const getProfile = (...args: Parameters<typeof profileService.getProfile>) => profileService.getProfile(...args);

export const updateProfile = (...args: Parameters<typeof profileService.updateProfile>) => profileService.updateProfile(...args);
