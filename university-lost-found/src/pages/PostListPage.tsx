
import { useEffect, useState } from "react";
import { getPosts } from "../services/postService";
import type { Post, PostType } from "../types/post";

function PostListPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<PostType | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPosts() {
      try {
        setLoading(true);
        setError("");

        const data = await getPosts(
          filter === "ALL" ? undefined : filter
        );

        setPosts(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "게시글을 불러오지 못했습니다."
        );
      } finally {
        setLoading(false);
      }
    }

    loadPosts();
  }, [filter]);

  return (
    <main
      style={{
        maxWidth: "900px",
        margin: "40px auto",
        padding: "20px",
      }}
    >
      <h1>분실물 찾기</h1>
      <p>우리 학교의 분실물과 습득물 정보를 확인해 보세요.</p>

      {/* 게시글 필터 */}
      <div style={{ display: "flex", gap: "10px", margin: "25px 0" }}>
        <button onClick={() => setFilter("ALL")}>
          전체
        </button>

        <button onClick={() => setFilter("LOST")}>
          분실물
        </button>

        <button onClick={() => setFilter("FOUND")}>
          습득물
        </button>
      </div>

      {/* 로딩 */}
      {loading && <p>게시글을 불러오는 중입니다...</p>}

      {/* 오류 */}
      {error && <p role="alert">{error}</p>}

      {/* 게시글 목록 */}
      {!loading && !error && posts.length === 0 && (
        <p>등록된 게시글이 없습니다.</p>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: "20px",
        }}
      >
        {posts.map((post) => (
          <article
            key={post.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "12px",
              overflow: "hidden",
              padding: "12px",
            }}
          >
            {post.image_urls.length > 0 ? (
              <img
                src={post.image_urls[0]}
                alt={post.title}
                style={{
                  width: "100%",
                  height: "180px",
                  objectFit: "cover",
                  borderRadius: "8px",
                }}
              />
            ) : (
              <div
                style={{
                  height: "180px",
                  background: "#eee",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "8px",
                }}
              >
                사진 없음
              </div>
            )}

            <p>
              <strong>
                {post.type === "LOST" ? "분실물" : "습득물"}
              </strong>
            </p>

            <h3>{post.title}</h3>

            <p>카테고리: {post.category}</p>

            <p>
              장소: {[post.building, post.location_detail]
                .filter(Boolean)
                .join(" ") || "장소 미입력"}
            </p>

            <p>날짜: {post.event_date}</p>

            <p>
              등록일:{" "}
              {new Date(post.created_at).toLocaleDateString("ko-KR")}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}

export default PostListPage;
