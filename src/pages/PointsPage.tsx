import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import { useCompany } from "../context/CompanyContext";

type Point = {
  id: number;
  company_id: number;
  name: string;
  address: string | null;
  description: string | null;
  status: string;
};

export default function PointsPage() {
  const {companyId,  loading: companyLoading,  error: companyError,
} = useCompany();
  const [points, setPoints] = useState<Point[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");

  const loadPoints = useCallback(async () => {
  if (!companyId) {
    return;
  }

  setLoading(true);
  setError("");

 console.log("companyId =", companyId);

const { data, error: loadError } = await supabase
  .from("points")
  .select("id, company_id, name, address, description, status")
  .eq("company_id", companyId)
  .order("id", { ascending: true });

console.log("points data =", data);
console.log("points error =", loadError);

  if (loadError) {
    setError(loadError.message);
    setLoading(false);
    return;
  }

  setPoints(data ?? []);
  setLoading(false);
}, [companyId]);

  useEffect(() => {
    void loadPoints();
  }, [loadPoints]);

  function resetForm() {
    setName("");
    setAddress("");
    setDescription("");
    setShowForm(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanName = name.trim();

    if (!cleanName) {
      setError("Введите название точки.");
      return;
    }

    setSaving(true);
    setError("");

    const { data, error: insertError } = await supabase
      .from("points")
      .insert({
        company_id: companyId,
        name: cleanName,
        address: address.trim() || null,
        description: description.trim() || null,
        status: "active",
      })
      .select("id, company_id, name, address, description, status")
      .single();

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    setPoints((currentPoints) => [...currentPoints, data]);
    setSaving(false);
    resetForm();
  }
if (companyLoading) {
  return <div className="rounded-xl border bg-white p-6">Загрузка компании...</div>;
}

if (companyError) {
  return (
    <div className="rounded-xl border border-red-300 bg-red-50 p-6 text-red-700">
      {companyError}
    </div>
  );
}

if (!companyId) {
  return (
    <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-6">
      Компания не найдена.
    </div>
  );
}
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Точки</h1>
          <p className="mt-1 text-sm text-gray-500">
            Управление торговыми точками компании
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setShowForm(true);
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700"
        >
          + Добавить точку
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700">
          Ошибка: {error}
        </div>
      )}

      {loading && (
        <div className="rounded-xl border bg-white p-6 text-gray-600">
          Загрузка...
        </div>
      )}

      {!loading && points.length === 0 && (
        <div className="rounded-xl border bg-white p-8 text-center">
          <h2 className="text-lg font-semibold text-gray-900">
            Пока нет ни одной точки
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Нажмите «Добавить точку», чтобы создать первую запись.
          </p>
        </div>
      )}

      {!loading && points.length > 0 && (
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Название
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Адрес
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Описание
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    Статус
                  </th>
                </tr>
              </thead>

              <tbody>
                {points.map((point) => (
                  <tr
                    key={point.id}
                    className="border-t transition hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {point.name}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {point.address || "Не указан"}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {point.description || "Нет описания"}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={
                          point.status === "active"
                            ? "inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
                            : "inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
                        }
                      >
                        {point.status === "active"
                          ? "Активна"
                          : point.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-gray-900">
                Новая точка
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Заполните данные новой торговой точки.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="point-name"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Название *
                </label>

                <input
                  id="point-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Например, Филиал №2"
                  autoFocus
                  className="w-full rounded-lg border px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="point-address"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Адрес
                </label>

                <input
                  id="point-address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Например, Астана"
                  className="w-full rounded-lg border px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="point-description"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Описание
                </label>

                <textarea
                  id="point-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Дополнительная информация"
                  rows={4}
                  className="w-full resize-none rounded-lg border px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-lg border px-4 py-2 text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Отмена
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Сохранение..." : "Сохранить"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}