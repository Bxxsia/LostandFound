
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function TestConnection() {
  const [message, setMessage] = useState("확인 중...");

  useEffect(() => {
    const checkConnection = async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("id")
        .limit(1);

      if (error) {
        if (
          error.code === "42501" ||
          error.message.includes("permission denied")
        ) {
          setMessage(
            "Supabase 연결 성공! 현재 로그인하지 않아 조회 권한이 없습니다."
          );
          return;
        }

        setMessage(`오류: ${error.message}`);
        return;
      }

      setMessage(
        `Supabase 연결 성공! 게시글 ${data.length}개 조회 완료`
      );
    };

    checkConnection();
  }, []);

  return (
    <div>
      <h1>Supabase 연결 테스트</h1>
      <p>{message}</p>
    </div>
  );
}

export default TestConnection;
