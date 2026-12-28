
// 게시글 종류
export type PostType = "LOST" | "FOUND";

// 게시글 상태
export type PostStatus =
  | "ACTIVE"
  | "RESOLVED"
  | "EXPIRED"
  | "HIDDEN";

// 습득물 보관 방식
export type StorageType =
  | "DORMITORY"
  | "DESIGNATED_PLACE"
  | "LOCATION_REPORTED";

// 게시글 데이터 구조
export interface Post {
  id: string;
  user_id: string;

  type: PostType;
  title: string;
  category: string;
  description: string;

  image_urls: string[];

  building: string | null;
  location_detail: string | null;

  event_date: string;

  storage_type: StorageType | null;

  status: PostStatus;

  created_at: string;
  expires_at: string;
}

// 게시글 등록에 필요한 데이터
export interface CreatePostInput {
  type: PostType;
  title: string;
  category: string;
  description: string;
  image_urls?: string[];

  building?: string;
  location_detail?: string;

  event_date: string;
  storage_type?: StorageType;
}
