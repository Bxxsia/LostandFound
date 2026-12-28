
import { useState } from "react";
import {
  signUp,
  signIn,
  signOut,
  getCurrentUser,
} from "../services/authService";

function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const handleSignUp = async () => {
    try {
      const data = await signUp(email, password);

      if (data.session) {
        setUserEmail(data.user?.email ?? "");
        setMessage("회원가입 및 로그인 성공!");
      } else {
        setMessage("회원가입 완료! 이메일 인증을 확인해 주세요.");
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "회원가입 실패"
      );
    }
  };

  const handleSignIn = async () => {
    try {
      const data = await signIn(email, password);
      setUserEmail(data.user.email ?? "");
      setMessage("로그인 성공!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "로그인 실패"
      );
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setUserEmail("");
      setMessage("로그아웃되었습니다.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "로그아웃 실패"
      );
    }
  };

  const handleCheckUser = async () => {
    try {
      const user = await getCurrentUser();
      setUserEmail(user.email ?? "");
      setMessage(user.email ?? "로그인한 사용자가 없습니다.");
    } catch {
      setUserEmail("");
      setMessage("로그인한 사용자가 없습니다.");
    }
  };

  return (
    <main style={{ padding: "30px", maxWidth: "400px" }}>
      <h1>분실물 서비스 로그인</h1>

      <input
        type="email"
        placeholder="이메일"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <br /><br />

      <input
        type="password"
        placeholder="비밀번호"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <br /><br />

      <button onClick={handleSignUp}>회원가입</button>
      <button onClick={handleSignIn}>로그인</button>
      <button onClick={handleSignOut}>로그아웃</button>
      <button onClick={handleCheckUser}>로그인 상태 확인</button>

      <p>{message}</p>

      {userEmail && <p>현재 사용자: {userEmail}</p>}
    </main>
  );
}

export default AuthPage;
