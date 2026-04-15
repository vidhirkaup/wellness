// Generated types — run `supabase gen types typescript --linked > lib/supabase/types.ts`
// after linking the Supabase project. This is a hand-written skeleton for development.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          display_name: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          display_name?: string | null | undefined;
          created_at?: string | undefined;
        };
        Update: {
          id?: string | undefined;
          user_id?: string | undefined;
          display_name?: string | null | undefined;
          created_at?: string | undefined;
        };
        Relationships: [];
      };
      mood_entries: {
        Row: {
          id: string;
          user_id: string;
          emoji: string;
          score: number;
          note: string | null;
          entry_date: string;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          emoji: string;
          score: number;
          note?: string | null | undefined;
          entry_date: string;
          created_at?: string | undefined;
        };
        Update: {
          id?: string | undefined;
          user_id?: string | undefined;
          emoji?: string | undefined;
          score?: number | undefined;
          note?: string | null | undefined;
          entry_date?: string | undefined;
          created_at?: string | undefined;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          priority: 'low' | 'medium' | 'high';
          completed: boolean;
          completed_at: string | null;
          due_date: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          title: string;
          priority: 'low' | 'medium' | 'high';
          completed?: boolean | undefined;
          completed_at?: string | null | undefined;
          due_date?: string | null | undefined;
          created_at?: string | undefined;
        };
        Update: {
          id?: string | undefined;
          user_id?: string | undefined;
          title?: string | undefined;
          priority?: 'low' | 'medium' | 'high' | undefined;
          completed?: boolean | undefined;
          completed_at?: string | null | undefined;
          due_date?: string | null | undefined;
          created_at?: string | undefined;
        };
        Relationships: [];
      };
      journal_entries: {
        Row: {
          id: string;
          user_id: string;
          content: string;
          entry_date: string;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          content: string;
          entry_date: string;
          created_at?: string | undefined;
        };
        Update: {
          id?: string | undefined;
          user_id?: string | undefined;
          content?: string | undefined;
          entry_date?: string | undefined;
          created_at?: string | undefined;
        };
        Relationships: [];
      };
      ai_insights: {
        Row: {
          id: string;
          user_id: string;
          week_start: string;
          summary: string;
          suggestion_1: string;
          suggestion_2: string;
          generated_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          week_start: string;
          summary: string;
          suggestion_1: string;
          suggestion_2: string;
          generated_at?: string | undefined;
        };
        Update: {
          id?: string | undefined;
          user_id?: string | undefined;
          week_start?: string | undefined;
          summary?: string | undefined;
          suggestion_1?: string | undefined;
          suggestion_2?: string | undefined;
          generated_at?: string | undefined;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
