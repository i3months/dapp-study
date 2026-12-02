// Supabase public 스키마 타입 (db/migration 기준)
// 재생성: npx supabase gen types typescript --project-id <project-ref> --schema public > database.types.ts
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
      survey: {
        Row: {
          id: string;
          title: string;
          description: string;
          target_number: number;
          reward_amount: number;
          questions: Json;
          owner: string;
          image: string | null;
          view: number;
          created_at: string;
        };
        Insert: {
          id: string;
          title: string;
          description: string;
          target_number: number;
          reward_amount: number;
          questions: Json;
          owner: string;
          image?: string | null;
          view?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["survey"]["Insert"]>;
        Relationships: [];
      };
      answer: {
        Row: {
          id: number;
          survey_id: string;
          respondent: string;
          answers: Json;
          tx_hash: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          survey_id: string;
          respondent: string;
          answers: Json;
          tx_hash?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["answer"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "answer_survey_id_survey_id_fk";
            columns: ["survey_id"];
            isOneToOne: false;
            referencedRelation: "survey";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      increment_survey_view: {
        Args: { p_id: string };
        Returns: undefined;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
