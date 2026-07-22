import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  WalletCards,
} from "lucide-react";

function DashboardPage() {
  const cards = [
    {
      title: "Доходы",
      value: "0 ₸",
      description: "За текущий месяц",
      icon: ArrowUpRight,
    },
    {
      title: "Расходы",
      value: "0 ₸",
      description: "За текущий месяц",
      icon: ArrowDownLeft,
    },
    {
      title: "Остаток",
      value: "0 ₸",
      description: "По всем счетам",
      icon: WalletCards,
    },
    {
      title: "Компании",
      value: "1",
      description: "Доступных компаний",
      icon: Building2,
    },
  ];

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm text-muted-foreground">Главная</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          Добро пожаловать в FinanceKZ
        </h1>
        <p className="mt-2 text-muted-foreground">
          Краткий обзор финансов и последних операций.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>

              <div className="rounded-lg bg-muted p-2">
                <card.icon className="h-5 w-5" />
              </div>
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-bold">{card.value}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                {card.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Последние операции</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <div className="grid grid-cols-4 bg-muted px-4 py-3 text-sm font-medium">
              <span>Дата</span>
              <span>Категория</span>
              <span>Контрагент</span>
              <span className="text-right">Сумма</span>
            </div>

            <div className="px-4 py-12 text-center text-sm text-muted-foreground">
              Пока операций нет
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default DashboardPage;