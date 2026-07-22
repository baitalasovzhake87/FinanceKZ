export default function Points() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Точки</h1>

        <button className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          + Добавить
        </button>
      </div>

      <div className="rounded-xl border p-6">
        Пока нет точек
      </div>
    </div>
  );
}