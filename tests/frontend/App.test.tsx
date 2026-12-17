import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfilePage } from '../../frontend/src/features/profile/ProfilePage';
import { SkillsPage } from '../../frontend/src/features/skills/SkillsPage';

const { mockUpsertPayload, mockSupabase } = vi.hoisted(() => {
  const upsertPayloads: Array<Record<string, unknown>> = [];

  const catalogRows = [
    { id: 'cat-1', name: 'React & TypeScript', category: 'Software Development' },
    { id: 'cat-2', name: 'UI/UX Prototyping (Figma)', category: 'UI/UX Design' },
  ];

  const userSkillRows = [
    { id: 'us-1', skill_id: 'cat-1', skill_type: 'offered', proficiency: 'advanced' },
    { id: 'us-2', skill_id: 'cat-2', skill_type: 'wanted', proficiency: 'beginner' },
  ];

  const profileRow = {
    id: 'user-123',
    full_name: 'Ali Student',
    username: 'ali_dev',
    avatar_url: 'https://example.com/avatar.png',
    bio: 'Looking to exchange React for Python.',
    major: 'Software Engineering',
    year_of_study: '3',
    availability: 'Weekdays 18:00-20:00',
    created_at: '2026-12-01T00:00:00.000Z',
    updated_at: '2026-12-01T00:00:00.000Z',
  };

  const client = {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: 'user-123', email: 'ali@university.edu' } },
        error: null,
      }),
    },
    from: vi.fn((table: string) => {
      if (table === 'skills') {
        return {
          select: vi.fn(() => ({
            order: vi.fn().mockResolvedValue({ data: catalogRows, error: null }),
            in: vi.fn().mockResolvedValue({ data: catalogRows, error: null }),
            ilike: vi.fn((_col: string, val: string) => ({
              limit: vi.fn(() => ({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: catalogRows.find((c) => c.name.toLowerCase() === val.toLowerCase()) ?? null,
                  error: null,
                }),
              })),
            })),
          })),
          insert: vi.fn((payload: { name: string; category: string }) => ({
            select: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: { id: 'cat-3', name: payload.name, category: payload.category },
                error: null,
              }),
            })),
          })),
        };
      }

      if (table === 'user_skills') {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              order: vi.fn().mockResolvedValue({ data: userSkillRows, error: null }),
            })),
          })),
          insert: vi.fn(() => ({
            select: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: { id: 'us-3' },
                error: null,
              }),
            })),
          })),
          delete: vi.fn(() => ({
            eq: vi.fn().mockResolvedValue({ error: null }),
          })),
        };
      }

      if (table === 'profiles') {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              limit: vi.fn(() => ({
                maybeSingle: vi.fn().mockResolvedValue({ data: profileRow, error: null }),
              })),
            })),
          })),
          upsert: vi.fn((payload: Record<string, unknown>) => {
            upsertPayloads.push(payload);
            return {
              select: vi.fn(() => ({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: { ...profileRow, ...payload },
                  error: null,
                }),
              })),
            };
          }),
        };
      }

      throw new Error(`Unexpected table: ${table}`);
    }),
  };

  return { mockUpsertPayload: upsertPayloads, mockSupabase: client };
});

vi.mock('../../frontend/src/lib/supabase', () => ({
  supabase: mockSupabase,
}));

vi.mock('../../frontend/src/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'user-123', email: 'ali@university.edu' },
    session: null,
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  }),
}));

describe('CareerLink Frontend - Skills & Profile (Dev 2)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpsertPayload.length = 0;
  });

  afterEach(() => {
    cleanup();
  });

  it('renders Offered and Wanted skills sections properly', async () => {
    render(<SkillsPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /^Skills$/i })).toBeInTheDocument();
      expect(screen.getByText('React & TypeScript')).toBeInTheDocument();
      expect(screen.getByText('UI/UX Prototyping (Figma)')).toBeInTheDocument();
    });
  });

  it('allows adding a new offered skill and removing an existing skill', async () => {
    render(<SkillsPage />);

    await waitFor(() => {
      expect(screen.getByText('React & TypeScript')).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText(/React, Python, Public speaking/i);
    fireEvent.change(input, { target: { value: 'Docker' } });

    const addButton = screen.getByRole('button', { name: /Add skill/i });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText('Docker')).toBeInTheDocument();
    });

    const removeButton = screen.getByRole('button', { name: /Remove Docker/i });
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(screen.queryByText('Docker')).not.toBeInTheDocument();
    });
  });

  it('renders ProfilePage with read-only email, all US-03 fields, and saves without email column', async () => {
    render(<ProfilePage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /^Profile$/i })).toBeInTheDocument();
    });

    const emailInput = screen.getByLabelText(/^Email$/i) as HTMLInputElement;
    expect(emailInput.value).toBe('ali@university.edu');
    expect(emailInput).toHaveAttribute('readonly');
    expect(emailInput).toBeDisabled();

    expect((screen.getByLabelText(/Full name/i) as HTMLInputElement).value).toBe('Ali Student');
    expect((screen.getByLabelText(/Username/i) as HTMLInputElement).value).toBe('ali_dev');
    expect((screen.getByLabelText(/Major/i) as HTMLInputElement).value).toBe('Software Engineering');
    expect((screen.getByLabelText(/Year of study/i) as HTMLSelectElement).value).toBe('3');
    expect((screen.getByLabelText(/Availability/i) as HTMLInputElement).value).toBe('Weekdays 18:00-20:00');
    expect((screen.getByLabelText(/Avatar URL/i) as HTMLInputElement).value).toBe('https://example.com/avatar.png');
    expect((screen.getByLabelText(/Bio/i) as HTMLTextAreaElement).value).toBe('Looking to exchange React for Python.');

    fireEvent.change(screen.getByLabelText(/Username/i), { target: { value: 'ali_updated' } });
    fireEvent.change(screen.getByLabelText(/Year of study/i), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: /Save profile/i }));

    await waitFor(() => {
      expect(screen.getByText('Profile saved successfully.')).toBeInTheDocument();
    });

    expect(mockUpsertPayload).toHaveLength(1);
    expect(mockUpsertPayload[0]).toMatchObject({
      id: 'user-123',
      full_name: 'Ali Student',
      username: 'ali_updated',
      avatar_url: 'https://example.com/avatar.png',
      major: 'Software Engineering',
      year_of_study: '4',
      availability: 'Weekdays 18:00-20:00',
      bio: 'Looking to exchange React for Python.',
    });
    expect(mockUpsertPayload[0]).not.toHaveProperty('email');
  });
});
