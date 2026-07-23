import { useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";

type LoginPageProps = {
  onLoginSuccess: () => void;
};

type AuthMode = "login" | "register";
type RegisterStep = "form" | "verification";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [registerStep, setRegisterStep] =
    useState<RegisterStep>("form");

  const [companyName, setCompanyName] = useState("");
  const [bin, setBin] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  const [otp, setOtp] = useState<string[]>(
    Array(OTP_LENGTH).fill(""),
  );

  const [resendSeconds, setResendSeconds] =
    useState(RESEND_SECONDS);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const verificationCode = otp.join("");
  const cleanEmail = email.trim().toLowerCase();

  useEffect(() => {
    if (
      mode !== "register" ||
      registerStep !== "verification" ||
      resendSeconds <= 0
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setResendSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [mode, registerStep, resendSeconds]);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setRegisterStep("form");
    setMessage("");
    setLoading(false);
    setOtp(Array(OTP_LENGTH).fill(""));
    setResendSeconds(RESEND_SECONDS);
    setPassword("");
    setPasswordConfirm("");
  }

  function formatSeconds(value: number) {
    return `00:${value.toString().padStart(2, "0")}`;
  }

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!cleanEmail) {
      setMessage("Введите email.");
      return;
    }

    if (!password) {
      setMessage("Введите пароль.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error) {
      setMessage(`Ошибка входа: ${error.message}`);
      setLoading(false);
      return;
    }

    setMessage("Вход выполнен успешно.");
    setLoading(false);
    onLoginSuccess();
  }

  async function handleRegister(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const cleanCompanyName = companyName.trim();
    const cleanBin = bin.replace(/\D/g, "");
    const cleanFullName = fullName.trim();
    const cleanPhone = phone.trim();

    if (!cleanCompanyName) {
      setMessage("Введите название компании.");
      return;
    }

    if (cleanBin && cleanBin.length !== 12) {
      setMessage("БИН должен состоять из 12 цифр.");
      return;
    }

    if (!cleanFullName) {
      setMessage("Введите ФИО директора.");
      return;
    }

    if (!cleanPhone) {
      setMessage("Введите номер телефона.");
      return;
    }

    if (!cleanEmail) {
      setMessage("Введите email.");
      return;
    }

    if (password.length < 6) {
      setMessage("Пароль должен содержать минимум 6 символов.");
      return;
    }

    if (password !== passwordConfirm) {
      setMessage("Пароли не совпадают.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          company_name: cleanCompanyName,
          bin: cleanBin || null,
          full_name: cleanFullName,
          phone: cleanPhone,
        },
      },
    });

    if (error) {
      setMessage(`Ошибка регистрации: ${error.message}`);
      setLoading(false);
      return;
    }

    if (data.session) {
      setLoading(false);
      setMessage("Компания успешно зарегистрирована.");
      onLoginSuccess();
      return;
    }

    setOtp(Array(OTP_LENGTH).fill(""));
    setRegisterStep("verification");
    setResendSeconds(RESEND_SECONDS);
    setMessage("Код подтверждения отправлен на email.");
    setLoading(false);

    window.setTimeout(() => {
      otpInputRefs.current[0]?.focus();
    }, 100);
  }

  function handleOtpChange(index: number, rawValue: string) {
    const digits = rawValue.replace(/\D/g, "");

    if (!digits) {
      const nextOtp = [...otp];
      nextOtp[index] = "";
      setOtp(nextOtp);
      return;
    }

    const nextOtp = [...otp];
    const digitsToInsert = digits.slice(0, OTP_LENGTH - index);

    for (let offset = 0; offset < digitsToInsert.length; offset += 1) {
      nextOtp[index + offset] = digitsToInsert[offset];
    }

    setOtp(nextOtp);
    setMessage("");

    const nextIndex = Math.min(
      index + digitsToInsert.length,
      OTP_LENGTH - 1,
    );

    otpInputRefs.current[nextIndex]?.focus();
  }

  function handleOtpKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace") {
      if (otp[index]) {
        const nextOtp = [...otp];
        nextOtp[index] = "";
        setOtp(nextOtp);
        return;
      }

      if (index > 0) {
        otpInputRefs.current[index - 1]?.focus();

        const nextOtp = [...otp];
        nextOtp[index - 1] = "";
        setOtp(nextOtp);
      }

      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpPaste(
    event: React.ClipboardEvent<HTMLInputElement>,
  ) {
    event.preventDefault();

    const pastedCode = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pastedCode) {
      return;
    }

    const nextOtp = Array(OTP_LENGTH).fill("");

    pastedCode.split("").forEach((digit, index) => {
      nextOtp[index] = digit;
    });

    setOtp(nextOtp);
    setMessage("");

    const focusIndex = Math.min(
      pastedCode.length,
      OTP_LENGTH - 1,
    );

    otpInputRefs.current[focusIndex]?.focus();
  }

  async function handleVerifyOtp(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (verificationCode.length !== OTP_LENGTH) {
      setMessage(`Введите код из ${OTP_LENGTH} цифр.`);
      return;
    }

    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: verificationCode,
      type: "email",
    });

    if (error) {
      setMessage(`Неверный или просроченный код: ${error.message}`);
      setLoading(false);
      return;
    }

    if (!data.session) {
      setMessage(
        "Email подтверждён, но сессия не создана. Попробуйте войти.",
      );
      setLoading(false);
      setMode("login");
      setRegisterStep("form");
      return;
    }

    setMessage("Email подтверждён. Выполняется вход...");
    setLoading(false);
    onLoginSuccess();
  }

  async function handleResendCode() {
    if (resendSeconds > 0 || loading || !cleanEmail) {
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.resend({
      type: "signup",
      email: cleanEmail,
    });

    if (error) {
      setMessage(`Не удалось отправить код: ${error.message}`);
      setLoading(false);
      return;
    }

    setOtp(Array(OTP_LENGTH).fill(""));
    setResendSeconds(RESEND_SECONDS);
    setMessage("Новый код отправлен на email.");
    setLoading(false);

    window.setTimeout(() => {
      otpInputRefs.current[0]?.focus();
    }, 100);
  }

  function handleChangeEmail() {
    setRegisterStep("form");
    setOtp(Array(OTP_LENGTH).fill(""));
    setResendSeconds(RESEND_SECONDS);
    setMessage("");
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="logo">F</div>

        <h1>FinanceKZ</h1>
        <p className="subtitle">Облачный финансовый учёт</p>

        {registerStep === "form" && (
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Вход
            </button>

            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                mode === "register"
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Регистрация
            </button>
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLogin}>
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="example@mail.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              disabled={loading}
              required
            />

            <label htmlFor="login-password">Пароль</label>
            <input
              id="login-password"
              type="password"
              placeholder="Введите пароль"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              disabled={loading}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Вход..." : "Войти"}
            </button>
          </form>
        ) : registerStep === "form" ? (
          <form onSubmit={handleRegister}>
            <label htmlFor="company-name">Название компании</label>
            <input
              id="company-name"
              type="text"
              placeholder='Например, ТОО "Арман"'
              value={companyName}
              onChange={(event) =>
                setCompanyName(event.target.value)
              }
              autoComplete="organization"
              disabled={loading}
              required
            />

            <label htmlFor="company-bin">БИН</label>
            <input
              id="company-bin"
              type="text"
              inputMode="numeric"
              placeholder="12 цифр, необязательно"
              value={bin}
              onChange={(event) => {
                const value = event.target.value
                  .replace(/\D/g, "")
                  .slice(0, 12);

                setBin(value);
              }}
              maxLength={12}
              disabled={loading}
            />

            <label htmlFor="full-name">ФИО директора</label>
            <input
              id="full-name"
              type="text"
              placeholder="Фамилия Имя Отчество"
              value={fullName}
              onChange={(event) =>
                setFullName(event.target.value)
              }
              autoComplete="name"
              disabled={loading}
              required
            />

            <label htmlFor="phone">Номер телефона</label>
            <input
              id="phone"
              type="tel"
              placeholder="+7 777 123 45 67"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              autoComplete="tel"
              disabled={loading}
              required
            />

            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              placeholder="director@company.kz"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              disabled={loading}
              required
            />

            <label htmlFor="register-password">Пароль</label>
            <input
              id="register-password"
              type="password"
              placeholder="Минимум 6 символов"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              autoComplete="new-password"
              minLength={6}
              disabled={loading}
              required
            />

            <label htmlFor="password-confirm">
              Повторите пароль
            </label>
            <input
              id="password-confirm"
              type="password"
              placeholder="Повторите пароль"
              value={passwordConfirm}
              onChange={(event) =>
                setPasswordConfirm(event.target.value)
              }
              autoComplete="new-password"
              minLength={6}
              disabled={loading}
              required
            />

            <button type="submit" disabled={loading}>
              {loading
                ? "Регистрация..."
                : "Создать компанию"}
            </button>
          </form>
        ) : (
          <div className="mt-6">
            <div className="mb-6 text-center">
              <h2 className="text-xl font-semibold text-slate-900">
                Проверьте вашу почту
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Мы отправили код подтверждения на
              </p>

              <p className="mt-1 break-all font-medium text-slate-900">
                {cleanEmail}
              </p>
            </div>

            <form onSubmit={handleVerifyOtp}>
              <label className="block text-center">
                Код подтверждения
              </label>

              <div
                className="my-4 flex justify-center gap-2"
                onPaste={handleOtpPaste}
              >
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      otpInputRefs.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={
                      index === 0 ? "one-time-code" : "off"
                    }
                    aria-label={`Цифра кода ${index + 1}`}
                    value={digit}
                    maxLength={1}
                    disabled={loading}
                    onChange={(event) =>
                      handleOtpChange(index, event.target.value)
                    }
                    onKeyDown={(event) =>
                      handleOtpKeyDown(index, event)
                    }
                    className="h-12 w-11 rounded-lg border border-slate-300 text-center text-xl font-semibold outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={
                  loading ||
                  verificationCode.length !== OTP_LENGTH
                }
              >
                {loading ? "Проверка..." : "Подтвердить"}
              </button>
            </form>

            <div className="mt-4 text-center">
              {resendSeconds > 0 ? (
                <p className="text-sm text-slate-500">
                  Отправить код повторно через{" "}
                  <strong>{formatSeconds(resendSeconds)}</strong>
                </p>
              ) : (
                <button
                  type="button"
                  className="forgot-button"
                  onClick={handleResendCode}
                  disabled={loading}
                >
                  Отправить код снова
                </button>
              )}

              <button
                type="button"
                className="forgot-button"
                onClick={handleChangeEmail}
                disabled={loading}
              >
                ← Изменить email
              </button>
            </div>
          </div>
        )}

        {message && <p className="message">{message}</p>}

        {mode === "login" && (
          <button
            className="forgot-button"
            type="button"
            disabled={loading}
          >
            Забыли пароль?
          </button>
        )}
      </section>
    </main>
  );
}

export default LoginPage;