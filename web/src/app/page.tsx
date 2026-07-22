import { Users, MessageSquare, Star, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Visão Geral</h1>
        <p className="text-gray-500 mt-2">Bem-vindo ao centro de comando do LM Bot.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Atendimentos" value="1.284" icon={MessageSquare} color="blue" trend="+12%" />
        <StatCard title="Novos Clientes" value="342" icon={Users} color="green" trend="+8%" />
        <StatCard title="Avaliação Média" value="4.9" icon={Star} color="orange" trend="0.1" />
        <StatCard title="Conversão" value="24%" icon={TrendingUp} color="purple" trend="+5%" />
      </div>

      <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm h-64 flex items-center justify-center text-gray-400 italic">
        Gráficos de desempenho em tempo real serão renderizados aqui.
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, trend }: any) {
  const colors: any = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    purple: "bg-purple-100 text-purple-600",
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className={`p-3 rounded-xl ${colors[color]}`}>
          <Icon size={24} />
        </div>
        <span className="text-green-500 text-sm font-bold bg-green-50 px-2 py-1 rounded-lg">
          {trend}
        </span>
      </div>
      <div className="mt-4">
        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">{title}</h3>
        <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
      </div>
    </div>
  );
}
