import { createClient } from "@supabase/supabase-js";

export type SkillType = "offered" | "wanted";
export type ProficiencyLevel = "beginner" | "intermediate" | "advanced";
export type ExchangeRequestStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "cancelled";
export type SessionStatus = "scheduled" | "completed" | "cancelled";
export type NotificationType =
  | "request_received"
  | "request_accepted"
  | "session_scheduled"
  | "session_cancelled"
  | "review_received"
  | "message";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          username: string | null;
          avatar_url: string | null;
          bio: string | null;
          major: string | null;
          year_of_study: string | null;
          availability: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          username?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          major?: string | null;
          year_of_study?: string | null;
          availability?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          username?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          major?: string | null;
          year_of_study?: string | null;
          availability?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      skills: {
        Row: {
          id: string;
          name: string;
          category: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          category: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          category?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      user_skills: {
        Row: {
          id: string;
          user_id: string;
          skill_id: string;
          skill_type: SkillType;
          proficiency: ProficiencyLevel;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          skill_id: string;
          skill_type: SkillType;
          proficiency?: ProficiencyLevel;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          skill_id?: string;
          skill_type?: SkillType;
          proficiency?: ProficiencyLevel;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      exchange_requests: {
        Row: {
          id: string;
          sender_id: string;
          receiver_id: string;
          offered_skill_id: string | null;
          requested_skill_id: string | null;
          message: string | null;
          status: ExchangeRequestStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sender_id: string;
          receiver_id: string;
          offered_skill_id?: string | null;
          requested_skill_id?: string | null;
          message?: string | null;
          status?: ExchangeRequestStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sender_id?: string;
          receiver_id?: string;
          offered_skill_id?: string | null;
          requested_skill_id?: string | null;
          message?: string | null;
          status?: ExchangeRequestStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          request_id: string;
          sender_id: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          request_id: string;
          sender_id: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          request_id?: string;
          sender_id?: string;
          content?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      sessions: {
        Row: {
          id: string;
          request_id: string | null;
          mentor_id: string;
          learner_id: string;
          skill_id: string | null;
          title: string;
          scheduled_at: string;
          duration_minutes: number;
          meeting_link: string | null;
          notes: string | null;
          status: SessionStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          request_id?: string | null;
          mentor_id: string;
          learner_id: string;
          skill_id?: string | null;
          title: string;
          scheduled_at: string;
          duration_minutes?: number;
          meeting_link?: string | null;
          notes?: string | null;
          status?: SessionStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          request_id?: string | null;
          mentor_id?: string;
          learner_id?: string;
          skill_id?: string | null;
          title?: string;
          scheduled_at?: string;
          duration_minutes?: number;
          meeting_link?: string | null;
          notes?: string | null;
          status?: SessionStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      session_reviews: {
        Row: {
          id: string;
          session_id: string;
          reviewer_id: string;
          reviewee_id: string;
          rating: number;
          feedback: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          reviewer_id: string;
          reviewee_id: string;
          rating: number;
          feedback?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          reviewer_id?: string;
          reviewee_id?: string;
          rating?: number;
          feedback?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: NotificationType;
          title: string;
          body: string | null;
          is_read: boolean;
          related_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: NotificationType;
          title: string;
          body?: string | null;
          is_read?: boolean;
          related_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: NotificationType;
          title?: string;
          body?: string | null;
          is_read?: boolean;
          related_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_skill_matches: {
        Args: { target_user_id: string };
        Returns: {
          peer_id: string;
          full_name: string;
          username: string | null;
          avatar_url: string | null;
          major: string | null;
          they_offer_you_want: string[];
          they_want_you_offer: string[];
          match_score: number;
        }[];
      };
      get_user_rating_summary: {
        Args: { target_user_id: string };
        Returns: {
          reviewee_id: string;
          average_rating: number;
          total_reviews: number;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to frontend/.env."
  );
}

export const supabase = createClient<Database>(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-anon-key"
);

export async function checkSupabaseConnection(): Promise<{
  ok: boolean;
  skillsCount: number;
  error?: string;
}> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      skillsCount: 0,
      error: "Supabase environment variables are not configured.",
    };
  }

  const { count, error } = await supabase
    .from("skills")
    .select("id", { count: "exact", head: true });

  if (error) {
    return { ok: false, skillsCount: 0, error: error.message };
  }

  return { ok: true, skillsCount: count ?? 0 };
}

export async function requestPasswordReset(
  email: string,
  redirectTo?: string
): Promise<void> {
  const targetUrl =
    redirectTo ??
    (typeof window !== "undefined"
      ? `${window.location.origin}/reset-password`
      : undefined);

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: targetUrl,
  });

  if (error) throw error;
}

export async function updateUserPassword(newPassword: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}
