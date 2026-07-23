import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";
import { supabase } from "../supabase";

type CompanyRole = "director" | "manager";

type CompanyContextValue = {
  companyId: number | null;
  companyUserId: number | null;
  role: CompanyRole | null;
  loading: boolean;
  error: string;
};

const CompanyContext = createContext<CompanyContextValue | undefined>(
  undefined,
);

type CompanyProviderProps = {
  children: ReactNode;
};

export function CompanyProvider({ children }: CompanyProviderProps) {
  const [companyId, setCompanyId] = useState<number | null>(null);
  const [companyUserId, setCompanyUserId] = useState<number | null>(null);
  const [role, setRole] = useState<CompanyRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCompany() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError(userError?.message || "Пользователь не найден.");
        setLoading(false);
        return;
      }

      const { data, error: companyError } = await supabase
        .from("company_users")
        .select("id, company_id, role")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();

      if (companyError) {
        setError(companyError.message);
        setLoading(false);
        return;
      }

      if (!data) {
        setError("Пользователь не привязан к активной компании.");
        setLoading(false);
        return;
      }

      if (data.role !== "director" && data.role !== "manager") {
        setError("Неизвестная роль пользователя.");
        setLoading(false);
        return;
      }

      setCompanyId(data.company_id);
      setCompanyUserId(data.id);
      setRole(data.role);
      setLoading(false);
    }

    void loadCompany();
  }, []);

  return (
    <CompanyContext.Provider
      value={{
        companyId,
        companyUserId,
        role,
        loading,
        error,
      }}
    >
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  const context = useContext(CompanyContext);

  if (!context) {
    throw new Error("useCompany должен использоваться внутри CompanyProvider.");
  }

  return context;
}
