import { useEffect, useState } from "react";
import { supabase } from "./supabase";

function App() {
  const [status, setStatus] = useState("Подключение к FinanceKZ...");

  useEffect(() => {
    async function checkConnection() {
      const { error } = await supabase.auth.getSession();

      if (error) {
        setStatus("❌ Ошибка подключения");
      } else {
        setStatus("✅ FinanceKZ подключен к Supabase");
      }
    }

    checkConnection();
  }, []);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        fontSize: "32px",
        fontWeight: "bold",
      }}
    >
      {status}
    </div>
  );
}

export default App;