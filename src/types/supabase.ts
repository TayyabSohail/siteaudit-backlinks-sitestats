export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      audit_duplicate_tags: {
        Row: {
          audit_task_id: string
          fetched_at: string
          id: string
          raw_response: Json
        }
        Insert: {
          audit_task_id: string
          fetched_at?: string
          id?: string
          raw_response: Json
        }
        Update: {
          audit_task_id?: string
          fetched_at?: string
          id?: string
          raw_response?: Json
        }
        Relationships: [
          {
            foreignKeyName: "audit_duplicate_tags_audit_task_id_fkey"
            columns: ["audit_task_id"]
            isOneToOne: true
            referencedRelation: "audit_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_issues: {
        Row: {
          audit_task_id: string
          fetched_at: string
          id: string
          raw_response: Json
        }
        Insert: {
          audit_task_id: string
          fetched_at?: string
          id?: string
          raw_response: Json
        }
        Update: {
          audit_task_id?: string
          fetched_at?: string
          id?: string
          raw_response?: Json
        }
        Relationships: [
          {
            foreignKeyName: "audit_issues_audit_task_id_fkey"
            columns: ["audit_task_id"]
            isOneToOne: true
            referencedRelation: "audit_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_pages: {
        Row: {
          audit_task_id: string
          fetched_at: string
          id: string
          raw_response: Json
        }
        Insert: {
          audit_task_id: string
          fetched_at?: string
          id?: string
          raw_response: Json
        }
        Update: {
          audit_task_id?: string
          fetched_at?: string
          id?: string
          raw_response?: Json
        }
        Relationships: [
          {
            foreignKeyName: "audit_pages_audit_task_id_fkey"
            columns: ["audit_task_id"]
            isOneToOne: true
            referencedRelation: "audit_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_redirect_chains: {
        Row: {
          audit_task_id: string
          fetched_at: string
          id: string
          raw_response: Json
        }
        Insert: {
          audit_task_id: string
          fetched_at?: string
          id?: string
          raw_response: Json
        }
        Update: {
          audit_task_id?: string
          fetched_at?: string
          id?: string
          raw_response?: Json
        }
        Relationships: [
          {
            foreignKeyName: "audit_redirect_chains_audit_task_id_fkey"
            columns: ["audit_task_id"]
            isOneToOne: true
            referencedRelation: "audit_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_resources: {
        Row: {
          audit_task_id: string
          fetched_at: string
          id: string
          raw_response: Json
        }
        Insert: {
          audit_task_id: string
          fetched_at?: string
          id?: string
          raw_response: Json
        }
        Update: {
          audit_task_id?: string
          fetched_at?: string
          id?: string
          raw_response?: Json
        }
        Relationships: [
          {
            foreignKeyName: "audit_resources_audit_task_id_fkey"
            columns: ["audit_task_id"]
            isOneToOne: true
            referencedRelation: "audit_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_summary: {
        Row: {
          audit_task_id: string
          fetched_at: string
          id: string
          raw_response: Json
        }
        Insert: {
          audit_task_id: string
          fetched_at?: string
          id?: string
          raw_response: Json
        }
        Update: {
          audit_task_id?: string
          fetched_at?: string
          id?: string
          raw_response?: Json
        }
        Relationships: [
          {
            foreignKeyName: "audit_summary_audit_task_id_fkey"
            columns: ["audit_task_id"]
            isOneToOne: true
            referencedRelation: "audit_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_tasks: {
        Row: {
          completed_at: string | null
          crawl_limit: number
          created_at: string
          dataforseo_task_id: string | null
          error_message: string | null
          id: string
          status: string
          target: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          crawl_limit: number
          created_at?: string
          dataforseo_task_id?: string | null
          error_message?: string | null
          id?: string
          status?: string
          target: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          crawl_limit?: number
          created_at?: string
          dataforseo_task_id?: string | null
          error_message?: string | null
          id?: string
          status?: string
          target?: string
          user_id?: string
        }
        Relationships: []
      }
      backlinks_api_log: {
        Row: {
          api_call_timestamp: string | null
          endpoint: string
          error_message: string | null
          log_id: string
          request_parameters: Json | null
          response_data: Json | null
          response_status_code: number | null
          target: string
          user_id: string
        }
        Insert: {
          api_call_timestamp?: string | null
          endpoint: string
          error_message?: string | null
          log_id?: string
          request_parameters?: Json | null
          response_data?: Json | null
          response_status_code?: number | null
          target: string
          user_id: string
        }
        Update: {
          api_call_timestamp?: string | null
          endpoint?: string
          error_message?: string | null
          log_id?: string
          request_parameters?: Json | null
          response_data?: Json | null
          response_status_code?: number | null
          target?: string
          user_id?: string
        }
        Relationships: []
      }
      content_article: {
        Row: {
          content: string
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      keywords: {
        Row: {
          allInTitle: number | null
          allInUrl: number | null
          cpc: number | null
          created_at: string
          id: string
          keyword: string
          list_id: string
          location: string | null
          locationCode: number
          ppc: number | null
          score: number | null
          updated_at: string
          volume: number | null
        }
        Insert: {
          allInTitle?: number | null
          allInUrl?: number | null
          cpc?: number | null
          created_at?: string
          id?: string
          keyword: string
          list_id: string
          location?: string | null
          locationCode: number
          ppc?: number | null
          score?: number | null
          updated_at?: string
          volume?: number | null
        }
        Update: {
          allInTitle?: number | null
          allInUrl?: number | null
          cpc?: number | null
          created_at?: string
          id?: string
          keyword?: string
          list_id?: string
          location?: string | null
          locationCode?: number
          ppc?: number | null
          score?: number | null
          updated_at?: string
          volume?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "keywords_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keywords_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "lists_view"
            referencedColumns: ["id"]
          },
        ]
      }
      lists: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      logs: {
        Row: {
          action_name: string
          created_at: string
          error: Json | null
          id: string
          input: Json | null
          response: Json | null
          total_cost: number | null
          user_id: string | null
        }
        Insert: {
          action_name: string
          created_at?: string
          error?: Json | null
          id?: string
          input?: Json | null
          response?: Json | null
          total_cost?: number | null
          user_id?: string | null
        }
        Update: {
          action_name?: string
          created_at?: string
          error?: Json | null
          id?: string
          input?: Json | null
          response?: Json | null
          total_cost?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      on_page_audit_results: {
        Row: {
          all_pages: Json | null
          all_resources: Json | null
          broken_links: Json | null
          completed_at: string | null
          crawl_limit: number | null
          created_at: string
          data_for_seo_task_id: string
          domain_info: Json | null
          duplicate_meta_descriptions: Json | null
          duplicate_title_tags: Json | null
          error_message: string | null
          id: string
          non_indexable_pages: Json | null
          onpage_score: number | null
          pages_by_resource: Json | null
          pages_duplicate_meta_tags: Json | null
          pages_has_links_to_redirects: Json | null
          pages_https_to_http_links: Json | null
          pages_is_4xx_code: Json | null
          pages_is_5xx_code: Json | null
          pages_is_broken: Json | null
          pages_is_orphan_page: Json | null
          pages_low_character_count: Json | null
          pages_low_content_rate: Json | null
          pages_no_description: Json | null
          pages_no_h1_tag: Json | null
          pages_no_title: Json | null
          pages_redirect_chain: Json | null
          pages_title_too_long: Json | null
          pages_title_too_short: Json | null
          redirect_chains: Json | null
          resources_broken: Json | null
          resources_no_image_alt: Json | null
          status: string | null
          summary: Json | null
          target: string
          user_id: string
        }
        Insert: {
          all_pages?: Json | null
          all_resources?: Json | null
          broken_links?: Json | null
          completed_at?: string | null
          crawl_limit?: number | null
          created_at?: string
          data_for_seo_task_id: string
          domain_info?: Json | null
          duplicate_meta_descriptions?: Json | null
          duplicate_title_tags?: Json | null
          error_message?: string | null
          id?: string
          non_indexable_pages?: Json | null
          onpage_score?: number | null
          pages_by_resource?: Json | null
          pages_duplicate_meta_tags?: Json | null
          pages_has_links_to_redirects?: Json | null
          pages_https_to_http_links?: Json | null
          pages_is_4xx_code?: Json | null
          pages_is_5xx_code?: Json | null
          pages_is_broken?: Json | null
          pages_is_orphan_page?: Json | null
          pages_low_character_count?: Json | null
          pages_low_content_rate?: Json | null
          pages_no_description?: Json | null
          pages_no_h1_tag?: Json | null
          pages_no_title?: Json | null
          pages_redirect_chain?: Json | null
          pages_title_too_long?: Json | null
          pages_title_too_short?: Json | null
          redirect_chains?: Json | null
          resources_broken?: Json | null
          resources_no_image_alt?: Json | null
          status?: string | null
          summary?: Json | null
          target: string
          user_id: string
        }
        Update: {
          all_pages?: Json | null
          all_resources?: Json | null
          broken_links?: Json | null
          completed_at?: string | null
          crawl_limit?: number | null
          created_at?: string
          data_for_seo_task_id?: string
          domain_info?: Json | null
          duplicate_meta_descriptions?: Json | null
          duplicate_title_tags?: Json | null
          error_message?: string | null
          id?: string
          non_indexable_pages?: Json | null
          onpage_score?: number | null
          pages_by_resource?: Json | null
          pages_duplicate_meta_tags?: Json | null
          pages_has_links_to_redirects?: Json | null
          pages_https_to_http_links?: Json | null
          pages_is_4xx_code?: Json | null
          pages_is_5xx_code?: Json | null
          pages_is_broken?: Json | null
          pages_is_orphan_page?: Json | null
          pages_low_character_count?: Json | null
          pages_low_content_rate?: Json | null
          pages_no_description?: Json | null
          pages_no_h1_tag?: Json | null
          pages_no_title?: Json | null
          pages_redirect_chain?: Json | null
          pages_title_too_long?: Json | null
          pages_title_too_short?: Json | null
          redirect_chains?: Json | null
          resources_broken?: Json | null
          resources_no_image_alt?: Json | null
          status?: string | null
          summary?: Json | null
          target?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      lists_view: {
        Row: {
          created_at: string | null
          description: string | null
          id: string | null
          keywords_count: number | null
          name: string | null
          updated_at: string | null
          user_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_user_backlinks_history: {
        Args: { p_user_id: string; p_limit: number }
        Returns: {
          domain: string
          last_searched_at: string
        }[]
      }
      get_user_dataforseo_credentials: {
        Args: { p_user_id: string }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
