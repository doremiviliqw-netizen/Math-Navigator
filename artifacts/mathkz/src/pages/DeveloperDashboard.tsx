import React from 'react';
import { useGetMe, useGetDeveloperStats } from '@workspace/api-client-react';
import { useLocation } from 'wouter';
import { Users, CheckCircle, Activity, Award, ShieldCheck, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function DeveloperDashboard() {
  const [, setLocation] = useLocation();
  const { data: user, isLoading: userLoading } = useGetMe({ query: { retry: false } });
  const { data: stats, isLoading: statsLoading } = useGetDeveloperStats({
    query: { enabled: !!user?.isDeveloper }
  });

  React.useEffect(() => {
    if (!userLoading && !user) {
      setLocation('/auth');
    } else if (user && !user.isDeveloper) {
      setLocation('/dashboard');
    }
  }, [user, userLoading, setLocation]);

  if (userLoading || statsLoading) {
    return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;
  }

  if (!stats) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-8">
        <ShieldCheck className="text-warning w-8 h-8" />
        <h1 className="text-3xl font-display font-bold text-white">Панель Разработчика</h1>
      </div>

      {/* KPI Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <div className="glass-card p-6 rounded-3xl border-l-4 border-l-primary">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-xl"><Users className="text-primary" /></div>
            <div>
              <p className="text-muted-foreground text-sm">Всего учеников</p>
              <p className="text-3xl font-bold text-white">{stats.totalUsers}</p>
            </div>
          </div>
        </div>
        
        <div className="glass-card p-6 rounded-3xl border-l-4 border-l-success">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-success/20 rounded-xl"><CheckCircle className="text-success" /></div>
            <div>
              <p className="text-muted-foreground text-sm">Решено задач (всего)</p>
              <p className="text-3xl font-bold text-white">{stats.totalTasksCompleted}</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl border-l-4 border-l-accent">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-accent/20 rounded-xl"><Activity className="text-accent" /></div>
            <div>
              <p className="text-muted-foreground text-sm">Активны сегодня</p>
              <p className="text-3xl font-bold text-white">{stats.activeToday}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Top Users Table */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Award className="text-warning" /> Топ учеников по XP
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-black/20 text-muted-foreground text-sm">
              <tr>
                <th className="px-6 py-4 font-medium">Ранг</th>
                <th className="px-6 py-4 font-medium">Пользователь</th>
                <th className="px-6 py-4 font-medium">Email</th>
                <th className="px-6 py-4 font-medium">Класс</th>
                <th className="px-6 py-4 font-medium">Уровень</th>
                <th className="px-6 py-4 font-medium">Задач решено</th>
                <th className="px-6 py-4 font-medium">Регистрация</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {stats.topUsers.map((u, i) => (
                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    {i === 0 ? <span className="text-warning text-lg font-bold">🥇 1</span> : 
                     i === 1 ? <span className="text-gray-300 text-lg font-bold">🥈 2</span> : 
                     i === 2 ? <span className="text-amber-600 text-lg font-bold">🥉 3</span> : 
                     <span className="text-muted-foreground">#{i+1}</span>}
                  </td>
                  <td className="px-6 py-4 font-bold text-white">{u.username}</td>
                  <td className="px-6 py-4 text-muted-foreground">{u.email}</td>
                  <td className="px-6 py-4 text-white">{u.grade ? `${u.grade} класс` : '-'}</td>
                  <td className="px-6 py-4 text-primary font-bold">Lvl {u.level} ({u.xp} XP)</td>
                  <td className="px-6 py-4 text-white">{u.tasksCompleted}</td>
                  <td className="px-6 py-4 text-muted-foreground">{format(new Date(u.createdAt), 'dd.MM.yyyy')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
