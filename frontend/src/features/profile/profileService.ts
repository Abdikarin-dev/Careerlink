import { createClient } from '@supabase/supabase-js';

export interface UserProfile {
  id: string;
  full_name: string;
  major: string;
  bio: string;
  avatar_url?: string;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const supabaseClient =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

const LOCAL_PROFILE_KEY = 'careerlink_demo_profile_v1';

const DEFAULT_PROFILE: UserProfile = {
  id: 'current-user',
  full_name: 'Student Member',
  major: 'Software Engineering',
  bio: 'Passionate about peer-to-peer skill exchange and collaborative learning.',
};

function readLocalProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function writeLocalProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export async function getProfile(userId?: string): Promise<UserProfile> {
  if (!supabaseClient) {
    return readLocalProfile();
  }

  try {
    let query = supabaseClient.from('profiles').select('*');
    if (userId) {
      query = query.eq('id', userId);
    }
    const { data, error } = await query.maybeSingle();
    if (error || !data) {
      return readLocalProfile();
    }
    const normalized: UserProfile = {
      id: String(data.id ?? 'current-user'),
      full_name: String(data.full_name ?? data.name ?? DEFAULT_PROFILE.full_name),
      major: String(data.major ?? data.department ?? DEFAULT_PROFILE.major),
      bio: String(data.bio ?? DEFAULT_PROFILE.bio),
      avatar_url: data.avatar_url ? String(data.avatar_url) : undefined,
    };
    writeLocalProfile(normalized);
    return normalized;
  } catch {
    return readLocalProfile();
  }
}

export async function updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
  const current = readLocalProfile();
  const merged: UserProfile = {
    ...current,
    ...updates,
    id: current.id || updates.id || 'current-user',
  };
  writeLocalProfile(merged);

  if (!supabaseClient) {
    return merged;
  }

  try {
    const { data, error } = await supabaseClient
      .from('profiles')
      .upsert(merged, { onConflict: 'id' })
      .select()
      .maybeSingle();

    if (!error && data) {
      const saved: UserProfile = {
        id: String(data.id ?? merged.id),
        full_name: String(data.full_name ?? merged.full_name),
        major: String(data.major ?? merged.major),
        bio: String(data.bio ?? merged.bio),
        avatar_url: data.avatar_url ? String(data.avatar_url) : merged.avatar_url,
      };
      writeLocalProfile(saved);
      return saved;
    }
  } catch {
    // Fallback to local state when backend table is not yet provisioned
  }

  return merged;
}
