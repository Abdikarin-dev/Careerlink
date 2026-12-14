import { supabase } from '../../lib/supabase';

export interface UserProfile {
  id: string;
  full_name: string;
  major: string;
  bio: string;
  username?: string | null;
  avatar_url?: string | null;
  university?: string | null;
  department?: string | null;
  graduation_year?: number | null;
  year_of_study?: string | null;
  availability?: string | null;
  created_at?: string;
  updated_at?: string;
}

interface ProfileQueryResult {
  data: unknown;
  error: { message: string } | null;
}

interface ProfilesQueryBuilder {
  select: (columns: string) => ProfilesQueryBuilder;
  eq: (column: string, value: string) => ProfilesQueryBuilder;
  limit: (count: number) => ProfilesQueryBuilder;
  upsert: (values: Record<string, unknown>, options?: { onConflict?: string }) => ProfilesQueryBuilder;
  maybeSingle: () => Promise<ProfileQueryResult>;
}

interface SupabaseProfileClientLike {
  from: (table: string) => ProfilesQueryBuilder;
  auth: {
    getUser: () => Promise<{ data?: { user?: { id?: string } | null } }>;
  };
}

const client = supabase as unknown as SupabaseProfileClientLike;
const profilesTable = () => client.from('profiles');

const normalizeProfile = (row: Record<string, unknown> | null | undefined, fallbackId = 'current-user'): UserProfile => ({
  id: typeof row?.id === 'string' && row.id.length > 0 ? row.id : fallbackId,
  full_name: typeof row?.full_name === 'string' ? row.full_name : '',
  major: typeof row?.major === 'string' ? row.major : typeof row?.department === 'string' ? row.department : '',
  bio: typeof row?.bio === 'string' ? row.bio : '',
  username: typeof row?.username === 'string' || row?.username === null ? row.username : undefined,
  avatar_url: typeof row?.avatar_url === 'string' || row?.avatar_url === null ? row.avatar_url : undefined,
  university: typeof row?.university === 'string' || row?.university === null ? row.university : undefined,
  department: typeof row?.department === 'string' || row?.department === null ? row.department : undefined,
  graduation_year:
    typeof row?.graduation_year === 'number' || row?.graduation_year === null ? row.graduation_year : undefined,
  year_of_study:
    typeof row?.year_of_study === 'string' || row?.year_of_study === null ? row.year_of_study : undefined,
  availability:
    typeof row?.availability === 'string' || row?.availability === null ? row?.availability : undefined,
  created_at: typeof row?.created_at === 'string' ? row.created_at : undefined,
  updated_at: typeof row?.updated_at === 'string' ? row.updated_at : undefined,
});

export async function getProfile(userIdParam?: string): Promise<UserProfile> {
  const { data: authData } = await client.auth.getUser();
  const userId = userIdParam ?? authData?.user?.id;

  let query = profilesTable().select('*');
  if (userId) {
    query = query.eq('id', userId);
  }

  const { data, error } = await query.limit(1).maybeSingle();
  if (error) {
    throw new Error(error.message);
  }

  return normalizeProfile(data as Record<string, unknown> | null, userId ?? 'current-user');
}

export async function updateProfile(
  userIdOrUpdates: string | Partial<UserProfile>,
  maybeUpdates?: Partial<UserProfile>,
): Promise<UserProfile> {
  const { data: authData } = await client.auth.getUser();
  const isStringId = typeof userIdOrUpdates === 'string';
  const updates: Partial<UserProfile> = isStringId ? (maybeUpdates ?? {}) : userIdOrUpdates;
  const userId = (isStringId ? userIdOrUpdates : updates.id) ?? authData?.user?.id ?? 'current-user';

  const payload: Record<string, unknown> = {
    ...updates,
    id: userId,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await profilesTable()
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return normalizeProfile(data as Record<string, unknown> | null, userId);
}