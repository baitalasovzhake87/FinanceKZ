import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import LoginPage from "./pages/LoginPage";
import MainLayout from "./layouts/MainLayout";
import "./App.css";
import { BrowserRouter } from "react-router-dom";
import AppRouter from "./routes/AppRouter";
import { CompanyProvider } from "./context/CompanyContext";

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return <div className="app-loading">Загрузка FinanceKZ...</div>;
  }

  if (!session) {
    return <LoginPage onLoginSuccess={() => {}} />;
  }

return (
  <BrowserRouter>
    <CompanyProvider>
      <MainLayout>
        <AppRouter />
      </MainLayout>
    </CompanyProvider>
  </BrowserRouter>
);

}

export default App;