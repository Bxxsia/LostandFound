
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { PostType, StorageType } from "../types/post";
import { createPost } from "../services/postService";
import { uploadPostImages } from "../services/storageService";

function CreatePostPage() {
  const [type, setType] = useState<PostType>("LOST");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("전자기기");
  const [description, setDescription] = useState("");
  const [building, setBuilding] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [storageType, setStorageType] = useState<StorageType | "">("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);

    if (selectedFiles.length + files.length > 5) {
      setMessage("사진은 최대 5장까지 등록할 수 있습니다.");
      event.target.value = "";
      return;
    }

    if (selectedFiles.some((file) => !file.type.startsWith("image/"))) {
      setMessage("이미지 파일만 선택할 수 있습니다.");
      event.target.value = "";
      return;
    }

    if (selectedFiles.some((file) => file.size > 5 * 1024 * 1024)) {
      setMessage("사진 한 장당 5MB 이하로 선택해 주세요.");
      event.target.value = "";
      return;
    }

    const nextFiles = [...files, ...selectedFiles];

    setFiles(nextFiles);
    setPreviews(nextFiles.map((file) => URL.createObjectURL(file)));
    setMessage("");
    event.target.value = "";
  }

  function removeImage(index: number) {
    URL.revokeObjectURL(previews[index]);

    setFiles((current) => current.filter((_, i) => i !== index));
    setPreviews((current) => current.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!eventDate) {
      setMessage("분실 또는 습득 날짜를 선택해 주세요.");
      return;
    }

    if (type === "FOUND" && !storageType) {
      setMessage("보관 방식을 선택해 주세요.");
      return;
    }

    try {
      setLoading(true);

      // 1. 사진 업로드
      const imageUrls = files.length > 0
        ? await uploadPostImages(files)
        : [];

      // 2. 게시글 저장
      await createPost({
        type,
        title,
        category,
        description,
        image_urls: imageUrls,
        building: building || undefined,
        location_detail: locationDetail || undefined,
        event_date: eventDate,
        storage_type: storageType || undefined,
      });

      setMessage("게시글이 성공적으로 등록되었습니다.");

      setTitle("");
      setDescription("");
      setBuilding("");
      setLocationDetail("");
      setEventDate("");
      setStorageType("");
      setFiles([]);
      setPreviews((current) => {
        current.forEach((url) => URL.revokeObjectURL(url));
        return [];
      });
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "게시글 등록에 실패했습니다."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: "650px", margin: "40px auto", padding: "20px" }}>
      <h1>분실물 / 습득물 등록</h1>

      <form onSubmit={handleSubmit}>
        <label>게시글 유형</label>
        <div>
          <button
            type="button"
            onClick={() => setType("LOST")}
            style={{
              background: type === "LOST" ? "#dbeafe" : "white",
            }}
          >
            분실물
          </button>

          <button
            type="button"
            onClick={() => setType("FOUND")}
            style={{
              background: type === "FOUND" ? "#dbeafe" : "white",
            }}
          >
            습득물
          </button>
        </div>

        <p>
          <label htmlFor="title">제목</label>
          <br />
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={100}
            placeholder="예: 검은색 지갑을 잃어버렸어요"
            style={{ width: "100%", padding: "10px" }}
          />
        </p>

        <p>
          <label htmlFor="category">카테고리</label>
          <br />
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ width: "100%", padding: "10px" }}
          >
            <option value="전자기기">전자기기</option>
            <option value="지갑">지갑</option>
            <option value="가방">가방</option>
            <option value="의류">의류</option>
            <option value="도서">도서</option>
            <option value="문구류">문구류</option>
            <option value="기타">기타</option>
          </select>
        </p>

        <p>
          <label htmlFor="description">상세 설명</label>
          <br />
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={5}
            maxLength={2000}
            placeholder="물건의 특징이나 상황을 자세히 작성해 주세요."
            style={{ width: "100%", padding: "10px" }}
          />
        </p>

        <p>
          <label htmlFor="eventDate">
            {type === "LOST" ? "분실 날짜" : "습득 날짜"}
          </label>
          <br />
          <input
            id="eventDate"
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            required
            style={{ padding: "10px" }}
          />
        </p>

        <p>
          <label htmlFor="building">건물 또는 장소</label>
          <br />
          <input
            id="building"
            value={building}
            onChange={(e) => setBuilding(e.target.value)}
            placeholder="예: 공학관"
            style={{ width: "100%", padding: "10px" }}
          />
        </p>

        <p>
          <label htmlFor="locationDetail">상세 위치</label>
          <br />
          <input
            id="locationDetail"
            value={locationDetail}
            onChange={(e) => setLocationDetail(e.target.value)}
            placeholder="예: 2층 강의실 앞"
            style={{ width: "100%", padding: "10px" }}
          />
        </p>

        {type === "FOUND" && (
          <p>
            <label htmlFor="storageType">보관 방식</label>
            <br />
            <select
              id="storageType"
              value={storageType}
              onChange={(e) =>
                setStorageType(e.target.value as StorageType | "")
              }
              required
              style={{ width: "100%", padding: "10px" }}
            >
              <option value="">선택해 주세요</option>
              <option value="DORMITORY">기숙사 보관</option>
              <option value="DESIGNATED_PLACE">지정 장소 보관</option>
              <option value="LOCATION_REPORTED">위치만 안내</option>
            </select>
          </p>
        )}

        <p>
          <label htmlFor="images">사진 (최대 5장, 한 장당 5MB 이하)</label>
          <br />
          <input
            id="images"
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageChange}
          />
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          {previews.map((preview, index) => (
            <div key={preview}>
              <img
                src={preview}
                alt={`선택한 사진 ${index + 1}`}
                style={{
                  width: "100px",
                  height: "100px",
                  objectFit: "cover",
                }}
              />
              <button
                type="button"
                onClick={() => removeImage(index)}
              >
                삭제
              </button>
            </div>
          ))}
        </div>

        <p>
          <button type="submit" disabled={loading}>
            {loading ? "등록 중..." : "게시글 등록"}
          </button>
        </p>

        {message && <p role="status">{message}</p>}
      </form>
    </main>
  );
}

export default CreatePostPage;
