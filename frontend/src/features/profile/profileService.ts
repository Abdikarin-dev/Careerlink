import { supabase } from '../../lib/supabase';

export interface StudentProfile {
  id: string;
  email: string;
  full_name: string;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  major: string | null;
  year_of_study: string | null;
  availability: string | null;
  created_at: string;
  updated_at: string;
}

export type UserProfile = StudentProfile;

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
    getUser: () => Promise<{ data?: { user?: { id?: string; email?: string } | null } }>;
  };
}

const client = supabase as unknown as SupabaseProfileClientLike;
const profilesTable = () => client.from('profiles');

const normalizeProfile = (
  row: Record<string, unknown> | null | undefined,
  fallbackId = 'current-user',
  fallbackEmail = '',
): StudentProfile => {
  const now = new Date().toISOString();
  return {
    id: typeof row?.id === 'string' && row.id.length > 0 ? row.id : fallbackId,
    email: typeof row?.email === 'string' ? row.email : fallbackEmail,
    full_name: typeof row?.full_name === 'string' ? row.full_name : '',
    username: typeof row?.username === 'string' ? row.username : null,
    avatar_url: typeof row?.avatar_url === 'string' ? row.avatar_url : null,
    bio: typeof row?.bio === 'string' ? row.bio : null,
    major:
      typeof row?.major === 'string'
        ? row.major
        : typeof row?.department === 'string'
          ? row.department
          : null,
    year_of_study: typeof row?.year_of_study === 'string' ? row.year_of_study : null,
    availability: typeof row?.availability === 'string' ? row.availability : null,
    created_at: typeof row?.created_at === 'string' ? row.created_at : now,
    updated_at: typeof row?.updated_at === 'string' ? row.updated_at : now,
  };
};

export async function getProfile(
  userIdParam?: string,
  userEmailParam?: string,
): Promise<StudentProfile> {
  const needsAuthLookup = !userIdParam || userEmailParam === undefined;
  const authData = needsAuthLookup ? (await client.auth.getUser()).data : undefined;
  const userId = userIdParam ?? authData?.user?.id;
  const userEmail = userEmailParam ?? authData?.user?.email ?? '';

  let query = profilesTable().select('*');
  if (userId) {
    query = query.eq('id', userId);
  }

  const { data, error } = await query.limit(1).maybeSingle();
  if (error) {
    throw new Error(error.message);
  }

  return normalizeProfile(data as Record<string, unknown> | null, userId ?? 'current-user', userEmail);
}

export async function updateProfile(
  userIdOrUpdates: string | Partial<StudentProfile>,
  maybeUpdates?: Partial<StudentProfile>,
): Promise<StudentProfile> {
  const isStringId = typeof userIdOrUpdates === 'string';
  const updates: Partial<StudentProfile> = isStringId ? (maybeUpdates ?? {}) : userIdOrUpdates;
  const needsAuthLookup = (!isStringId && !updates.id) || updates.email === undefined;
  const authData = needsAuthLookup ? (await client.auth.getUser()).data : undefined;
  const userId = (isStringId ? userIdOrUpdates : updates.id) ?? authData?.user?.id ?? 'current-user';
  const userEmail = updates.email ?? authData?.user?.email ?? '';

  const { email: _ignoredEmail, ...dbUpdates } = updates;
  void _ignoredEmail;

  const payload: Record<string, unknown> = {
    ...dbUpdates,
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

  return normalizeProfile(data as Record<string, unknown> | null, userId, userEmail);
}