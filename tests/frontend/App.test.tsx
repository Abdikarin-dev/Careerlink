import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SkillsPage } from '../../frontend/src/features/skills/SkillsPage';

vi.mock('../../frontend/src/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({
        data: [
          {
            id: 'skill-1',
            name: 'React & TypeScript',
            category: 'Software Development',
            level: 'Advanced',
            type: 'offered',
          },
          {
            id: 'skill-2',
            name: 'UI/UX Prototyping (Figma)',
            category: 'UI/UX Design',
            level: 'Beginner',
            type: 'wanted',
          },
        ],
        error: null,
      }),
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn().mockResolvedValue({
            data: {
              id: 'skill-3',
              name: 'Docker',
              category: 'Software Development',
              level: 'Intermediate',
              type: 'offered',
            },
            error: null,
          }),
        })),
      })),
      delete: vi.fn(() => ({
        eq: vi.fn().mockResolvedValue({ error: null }),
      })),
    })),
  },
}));

describe('CareerLink Frontend - Skills Management UI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders Offered and Wanted skills sections properly', async () => {
    render(<SkillsPage />);

    expect(
      screen.getByText(/Skills Exchange Management/i)
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('React & TypeScript')).toBeInTheDocument();
      expect(screen.getByText('UI/UX Prototyping (Figma)')).toBeInTheDocument();
    });
  });

  it('allows adding a new offered skill and removing an existing skill', async () => {
    render(<SkillsPage />);

    await waitFor(() => {
      expect(screen.getByText('React & TypeScript')).toBeInTheDocument();
    });

    const input = screen.getByLabelText(/Skill Name/i);
    fireEvent.change(input, { target: { value: 'Docker' } });

    const addButton = screen.getByRole('button', { name: /Add Skill/i });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText('Docker')).toBeInTheDocument();
    });

    const removeButton = screen.getByRole('button', {
      name: /Remove Docker/i,
    });
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(screen.queryByText('Docker')).not.toBeInTheDocument();
    });
  });
});
