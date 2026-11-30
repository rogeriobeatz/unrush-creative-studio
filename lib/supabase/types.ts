export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type ProjectStatus = "Briefing" | "Em andamento" | "Em revisão";
type AssetCategory =
  | "Logotipos"
  | "Fontes"
  | "Fotografia"
  | "Referências"
  | "Elementos gráficos"
  | "Moldes de camisetas";

type ProjectRow = {
  id: string;
  user_id: string;
  name: string;
  category: string;
  status: ProjectStatus;
  description: string;
  created_at: string;
  updated_at: string;
};

type BrandProfileRow = {
  user_id: string;
  manifesto: string;
  history: string;
  positioning: string;
  personality: string;
  audience: string;
  brand_values: string;
  tone: string;
  signatures: string;
  creative_guidelines: string;
  updated_at: string;
};

type BrandAssetRow = {
  id: string;
  user_id: string;
  category: AssetCategory;
  name: string;
  detail: string;
  file_name: string | null;
  file_path: string | null;
  content_type: string | null;
  file_size: number | null;
  official: boolean;
  source: string;
  tags: string[];
  added_at: string;
};

type BrandColorRow = {
  id: string;
  user_id: string;
  name: string;
  hex: string;
  rgb: string;
  cmyk: string;
  category: string;
  recommended_application: string;
  created_at: string;
  updated_at: string;
};

type BrandMoodboardRow = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
};

type BrandMoodboardItemRow = {
  moodboard_id: string;
  asset_id: string;
  user_id: string;
  added_at: string;
};

export type Database = {
  public: {
    Tables: {
      projects: Table<
        ProjectRow,
        Pick<ProjectRow, "name"> &
          Partial<Pick<ProjectRow, "category" | "status" | "description" | "id" | "user_id" | "created_at" | "updated_at">>,
        Partial<Omit<ProjectRow, "id" | "user_id" | "created_at">>
      >;
      brand_profiles: Table<
        BrandProfileRow,
        Omit<BrandProfileRow, "user_id" | "updated_at"> & {
          user_id?: string;
          updated_at?: string;
        },
        Partial<Omit<BrandProfileRow, "user_id">>
      >;
      brand_assets: Table<
        BrandAssetRow,
        Pick<BrandAssetRow, "category" | "name"> &
          Partial<Omit<BrandAssetRow, "category" | "name" | "id" | "user_id" | "added_at">> &
          Partial<Pick<BrandAssetRow, "id" | "user_id" | "added_at">>,
        Partial<Omit<BrandAssetRow, "id" | "user_id" | "added_at">>
      >;
      brand_colors: Table<
        BrandColorRow,
        Pick<BrandColorRow, "name" | "hex"> &
          Partial<Omit<BrandColorRow, "name" | "hex" | "id" | "user_id" | "created_at" | "updated_at">> &
          Partial<Pick<BrandColorRow, "id" | "user_id" | "created_at" | "updated_at">>,
        Partial<Omit<BrandColorRow, "id" | "user_id" | "created_at">>
      >;
      brand_moodboards: Table<
        BrandMoodboardRow,
        Pick<BrandMoodboardRow, "name"> &
          Partial<Omit<BrandMoodboardRow, "id" | "user_id" | "created_at" | "updated_at" | "name">> &
          Partial<Pick<BrandMoodboardRow, "id" | "user_id" | "created_at" | "updated_at">>,
        Partial<Omit<BrandMoodboardRow, "id" | "user_id" | "created_at">>
      >;
      brand_moodboard_items: Table<
        BrandMoodboardItemRow,
        Pick<BrandMoodboardItemRow, "moodboard_id" | "asset_id"> &
          Partial<Pick<BrandMoodboardItemRow, "user_id" | "added_at">>,
        Partial<Pick<BrandMoodboardItemRow, "added_at">>
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type { AssetCategory, ProjectStatus };
