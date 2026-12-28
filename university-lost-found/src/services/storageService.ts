
import { supabase } from "../lib/supabase";

export async function uploadPostImages(files: File[]) {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;

  const user = userData.user;

  if (!user) {
    throw new Error("로그인이 필요합니다.");
  }

  const uploadedUrls: string[] = [];

  for (const file of files) {
    // 이미지 파일인지 확인
    if (!file.type.startsWith("image/")) {
      throw new Error("이미지 파일만 업로드할 수 있습니다.");
    }

    // 파일 크기 제한: 5MB
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("이미지 파일은 5MB 이하만 업로드할 수 있습니다.");
    }

    const fileExtension = file.name.split(".").pop() || "jpg";
    const filePath = `${user.id}/${crypto.randomUUID()}.${fileExtension}`;

    const { error } = await supabase.storage
      .from("post-images")
      .upload(filePath, file);

    if (error) throw error;

    const { data } = supabase.storage
      .from("post-images")
      .getPublicUrl(filePath);

    uploadedUrls.push(data.publicUrl);
  }

  return uploadedUrls;
}
