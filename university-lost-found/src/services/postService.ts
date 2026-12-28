import { supabase } from "../lib/supabase";
import type {
  CreatePostInput,
  Post,
  PostType,
} from "../types/post";

export async function createPost(
  input: CreatePostInput
): Promise<Post> {
  // 현재 로그인한 사용자 확인
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;

  const user = userData.user;

  if (!user) {
    throw new Error("로그인이 필요합니다.");
  }

  // 게시글 데이터 저장
  const { data, error } = await supabase
    .from("posts")
    .insert({
      user_id: user.id,
      type: input.type,
      title: input.title,
      category: input.category,
      description: input.description,
      image_urls: input.image_urls ?? [],
      building: input.building ?? null,
      location_detail: input.location_detail ?? null,
      event_date: input.event_date,
      storage_type: input.storage_type ?? null,
    })
    .select()
    .single();

  if (error) throw error;

  return data as Post;
}


export async function getPosts(type?: PostType) {
  let query = supabase
    .from("posts")
    .select("*")
    .eq("status", "ACTIVE")
    .order("created_at", { ascending: false });

  if (type) {
    query = query.eq("type", type);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data as Post[];
}


export async function getPostById(id: string): Promise<Post> {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data as Post;
}
