import { useState } from "react";
import { supabase } from "../supabase";

type LoginPageProps = {
  onLoginSuccess: () => void;
};

function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(`Ошибка: ${error.message}`);
      setLoading(false);
      return;
    }

    setMessage("Вход выполнен успешно");
    setLoading(false);
    onLoginSuccess();
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="logo">F</div>

        <h1>FinanceKZ</h1>
        <p className="subtitle">Облачный финансовый учёт</p>

        <form onSubmit={handleLogin}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="example@mail.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            type="password"
            placeholder="Введите пароль"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Вход..." : "Войти"}
          </button>
        </form>

        {message && <p className="message">{message}</p>}

        <button className="forgot-button" type="button">
          Забыли пароль?
        </button>
      </section>
    </main>
  );
}

export default LoginPage;