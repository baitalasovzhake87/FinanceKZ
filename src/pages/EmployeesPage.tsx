import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function EmployeesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Сотрудники</h1>
          <p className="text-muted-foreground">
            Управление сотрудниками компании
          </p>
        </div>

        <Button>+ Добавить сотрудника</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Список сотрудников</CardTitle>
        </CardHeader>

        <CardContent>
          <p className="text-muted-foreground">
            Пока сотрудников нет.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
