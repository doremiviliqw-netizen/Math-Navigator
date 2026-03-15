import React from 'react';
import { useGetMe, useGetUserProgress } from '@workspace/api-client-react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { Target, Zap, Trophy, Flame, Loader2, Star } from 'lucide-react';

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { data: user, isLoading: userLoading } = useGetMe({ query: { retry: false } });
  
  // Only fetch progress if user is loaded and not a developer (developers have a separate dash)
  const shouldFetchProgress = !!user && !user.isDeveloper;
  const { data: progress, isLoading: progressLoading } = useGetUserProgress(user?.id || 0, {
    query: { enabled: shouldFetchProgress }
  });

  React.useEffect(() => {
    if (!userLoading && !user) {
      setLocation('/auth');
    }
    if (user && user.isDeveloper) {
      setLocation('/dev-dashboard');
    }
  }, [user, userLoading, setLocation]);

  if (userLoading || (shouldFetchProgress && progressLoading)) {
    return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;
  }

  if (!user || !progress) return null;

  const xpForNextLevel = 100; // Level calculation logic should ideally match backend
  const xpCurrentLevel = user.xp % 100;
  const progressPercent = (xpCurrentLevel / xpForNextLevel) * 100;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-display font-bold text-white mb-8">Привет, {user.username}!</h1>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {/* Level Card */}
        <div className="glass-card p-6 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-muted-foreground text-sm font-medium mb-1">Уровень</p>
              <h2 className="text-4xl font-display font-black text-white">{user.level}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30">
               <Star className="text-primary fill-primary/50" />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-muted-foreground mb-2">
              <span>{xpCurrentLevel} XP</span>
              <span>{xpForNextLevel} XP</span>
            </div>
            <div className="h-3 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }} 
                animate={{ width: `${progressPercent}%` }} 
                className="h-full bg-gradient-to-r from-primary to-accent relative"
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Streak Card */}
        <div className="glass-card p-6 rounded-3xl">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted-foreground text-sm font-medium mb-1">Дней подряд</p>
              <h2 className="text-4xl font-display font-black text-white">{progress.dailyStreak}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-warning/20 flex items-center justify-center border border-warning/30">
               <Flame className="text-warning fill-warning/50" />
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-6 flex items-center gap-2">
            Реши уравнение сегодня, чтобы не потерять стрик!
          </p>
        </div>

        {/* Total Tasks */}
        <div className="glass-card p-6 rounded-3xl">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted-foreground text-sm font-medium mb-1">Решено задач</p>
              <h2 className="text-4xl font-display font-black text-white">{progress.tasksCompleted}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-success/20 flex items-center justify-center border border-success/30">
               <Target className="text-success" />
            </div>
          </div>
        </div>
      </div>

      <h3 className="text-2xl font-bold text-white mb-6">Прогресс по темам</h3>
      <div className="grid md:grid-cols-2 gap-6">
        {progress.topicProgress.map((topic, idx) => {
          const pct = Math.round((topic.completed / topic.total) * 100);
          return (
            <div key={idx} className="glass-card p-5 rounded-2xl flex items-center gap-4 hover:bg-white/5 transition-colors">
              <div className="w-14 h-14 rounded-full border-4 border-white/10 flex items-center justify-center relative">
                {/* Simple SVG circle progress */}
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="8" className="text-transparent" />
                  <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="8" 
                    className="text-accent" strokeDasharray="289" strokeDashoffset={289 - (289 * pct) / 100} />
                </svg>
                <span className="text-xs font-bold text-white z-10">{pct}%</span>
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-white text-lg">{topic.topic}</h4>
                <p className="text-sm text-muted-foreground">{topic.completed} из {topic.total} модулей</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
