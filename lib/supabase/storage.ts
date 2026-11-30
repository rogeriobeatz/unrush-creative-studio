import type { SupabaseClient } from "@supabase/supabase-js";
import type { AssetCategory, Database, Tables } from "./types";

export const assetBucket = "brand-assets";
export const maxAssetFileSize = 50 * 1024 * 1024;
export type BrandAsset = Tables<"brand_assets">;
export type BrandAssetInput = {
  category: AssetCategory;
  name: string;
  detail?: string;
  official?: boolean;
  source?: string;
  tags?: string[];
};

export async function uploadBrandAsset(
  client: SupabaseClient<Database>,
  file: File,
  input: BrandAssetInput,
) {
  if (file.size > maxAssetFileSize) {
    throw new Error(`${file.name} excede o limite de 50 MB por arquivo.`);
  }

  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Sessão expirada. Entre novamente para enviar arquivos.");

  const safeName = file.name.replace(/[^\w.-]/g, "_");
  const path = `${userData.user.id}/${crypto.randomUUID()}/${safeName}`;
  const contentType = file.type || "application/octet-stream";
  const { error: uploadError } = await client.storage
    .from(assetBucket)
    .upload(path, file, { contentType, upsert: false });
  if (uploadError) throw uploadError;

  const { data: asset, error: insertError } = await client
    .from("brand_assets")
    .insert({
      ...input,
      detail: input.detail ?? "",
      official: input.official ?? false,
      source: input.source ?? "",
      tags: input.tags ?? [],
      file_name: file.name,
      file_path: path,
      content_type: contentType,
      file_size: file.size,
    })
    .select()
    .single();

  if (insertError) {
    const { error: cleanupError } = await client.storage.from(assetBucket).remove([path]);
    if (cleanupError) {
      throw new Error(
        `Não foi possível registrar ${file.name} (${insertError.message}) nem remover o arquivo enviado (${cleanupError.message}).`,
      );
    }
    throw new Error(`Não foi possível registrar ${file.name}: ${insertError.message}`);
  }

  return asset;
}

export async function createAssetSignedUrl(
  client: SupabaseClient<Database>,
  path: string,
) {
  const { data, error } = await client.storage
    .from(assetBucket)
    .createSignedUrl(path, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}

export async function deleteBrandAsset(
  client: SupabaseClient<Database>,
  asset: Pick<BrandAsset, "id" | "file_path">,
) {
  if (asset.file_path) {
    const { error: storageError } = await client.storage
      .from(assetBucket)
      .remove([asset.file_path]);
    if (storageError) throw storageError;
  }

  const { error } = await client.from("brand_assets").delete().eq("id", asset.id);
  if (error) {
    throw new Error(
      asset.file_path
        ? `O arquivo foi removido, mas o registro não pôde ser excluído: ${error.message}`
        : error.message,
    );
  }
}
