import { useEffect, useState } from "react";
import { supabase } from "../supabase";

type Point = {
  id: number;
  name: string;
  address: string | null;
};

export default function PointsPage() {
  const [points, setPoints] = useState<Point[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPoints() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("points")
        .select("id, name, address")
        .order("id", { ascending: true });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setPoints(data ?? []);
      setLoading(false);
    }

    loadPoints();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Точки</h1>

        <button className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          + Добавить точку
        </button>
      </div>

      {loading && (
        <div className="rounded-xl border p-6">
          Загрузка...
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-6 text-red-700">
          Ошибка: {error}
        </div>
      )}

      {!loading && !error && points.length === 0 && (
        <div className="rounded-xl border p-6">
          Пока нет ни одной точки.
        </div>
      )}

      {!loading && !error && points.length > 0 && (
        <div className="overflow-hidden rounded-xl border">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">Название</th>
                <th className="px-4 py-3 text-left">Адрес</th>
              </tr>
            </thead>

            <tbody>
              {points.map((point) => (
                <tr key={point.id} className="border-t">
                  <td className="px-4 py-3 font-medium">
                    {point.name}
                  </td>

                  <td className="px-4 py-3 text-gray-600">
                    {point.address || "Не указан"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}