import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Users, Search, Trophy, Star, Check, X } from 'lucide-react';
import { useGetMe } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';

interface FriendEntry { id: string; username: string; level: number; grade: number; status: 'friend' | 'pending' | 'none'; }

const MOCK_USERS: FriendEntry[] = [
  { id: '1', username: 'AlmaKZ', level: 7, grade: 9, status: 'friend' },
  { id: '2', username: 'Daniyar_Math', level: 12, grade: 11, status: 'friend' },
  { id: '3', username: 'AizatLearn', level: 4, grade: 8, status: 'pending' },
  { id: '4', username: 'NurlanPro', level: 9, grade: 10, status: 'none' },
  { id: '5', username: 'ZhuldyzStar', level: 3, grade: 7, status: 'none' },
  { id: '6', username: 'Bekzat11', level: 15, grade: 11, status: 'none' },
  { id: '7', username: 'AruhanKZ', level: 6, grade: 9, status: 'none' },
  { id: '8', username: 'SabinaGrade10', level: 8, grade: 10, status: 'none' },
];

export default function Friends() {
  const { language } = useAppStore();
  const t = translations[language];
  const { data: user } = useGetMe({ query: { retry: false } });
  const [users, setUsers] = useState<FriendEntry[]>(MOCK_USERS);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'friends' | 'find'>('friends');

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <Users size={48} className="text-muted-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-3">{t.friendsTitle}</h2>
        <p className="text-muted-foreground mb-6 text-sm">
          {language === 'kz' ? 'Достарды қосу үшін жүйеге кіріңіз' : language === 'en' ? 'Log in to manage your friends' : 'Войдите, чтобы добавлять друзей'}
        </p>
        <Link href="/auth" className="px-8 py-3 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-all inline-block">
          {t.login}
        </Link>
      </div>
    );
  }

  const sendRequest = (id: string) => setUsers(prev => prev.map(u => u.id === id ? { ...u, status: 'pending' } : u));
  const acceptFriend = (id: string) => setUsers(prev => prev.map(u => u.id === id ? { ...u, status: 'friend' } : u));
  const removeFriend = (id: string) => setUsers(prev => prev.map(u => u.id === id ? { ...u, status: 'none' } : u));

  const friends = users.filter(u => u.status === 'friend');
  const pending = users.filter(u => u.status === 'pending');
  const filtered = users.filter(u => u.username.toLowerCase().includes(search.toLowerCase()) && u.status !== 'friend');

  const LevelBadge = ({ level }: { level: number }) => (
    <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-bold border border-primary/20">Lvl {level}</span>
  );

  const UserCard = ({ u, actions }: { u: FriendEntry; actions: React.ReactNode }) => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="glass-card p-4 rounded-2xl flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm shrink-0">
        {u.username[0].toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-white text-sm truncate">{u.username}</p>
        <p className="text-xs text-muted-foreground">{u.grade} {language === 'kz' ? 'сынып' : language === 'en' ? 'grade' : 'класс'}</p>
      </div>
      <LevelBadge level={u.level} />
      {actions}
    </motion.div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">{t.friendsTitle}</h1>
        <p className="text-muted-foreground text-sm">
          {language === 'kz' ? 'Достарыңызбен жарысыңыз және бірге оқыңыз' : language === 'en' ? 'Compete with friends and learn together' : 'Соревнуйтесь с друзьями и учитесь вместе'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="glass-card p-4 rounded-2xl text-center">
          <div className="text-2xl font-display font-black text-white">{friends.length}</div>
          <div className="text-xs text-muted-foreground mt-1">{language === 'kz' ? 'дос' : language === 'en' ? 'friends' : 'друзей'}</div>
        </div>
        <div className="glass-card p-4 rounded-2xl text-center">
          <div className="text-2xl font-display font-black text-warning">{user.level || 1}</div>
          <div className="text-xs text-muted-foreground mt-1">{language === 'kz' ? 'сіздің деңгейіңіз' : language === 'en' ? 'your level' : 'ваш уровень'}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('friends')}
          className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === 'friends' ? 'bg-primary text-white' : 'glass-card text-muted-foreground hover:text-white'}`}>
          {t.friends} ({friends.length})
        </button>
        <button onClick={() => setTab('find')}
          className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === 'find' ? 'bg-primary text-white' : 'glass-card text-muted-foreground hover:text-white'}`}>
          {t.addFriend}
        </button>
      </div>

      {tab === 'friends' && (
        <div className="space-y-3">
          {/* Pending requests */}
          {pending.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">{t.friendRequests}</h3>
              {pending.map(u => (
                <UserCard key={u.id} u={u} actions={
                  <div className="flex gap-1">
                    <button onClick={() => acceptFriend(u.id)} className="p-2 rounded-xl bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors"><Check size={16} /></button>
                    <button onClick={() => removeFriend(u.id)} className="p-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"><X size={16} /></button>
                  </div>
                } />
              ))}
            </div>
          )}

          {friends.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users size={40} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">{language === 'kz' ? 'Достар жоқ. Бастапқыда іздеу арқылы дос қосыңыз!' : language === 'en' ? 'No friends yet. Find users to add!' : 'Пока нет друзей. Найдите пользователей и добавьте!'}</p>
            </div>
          ) : (
            <>
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">{language === 'kz' ? 'Менің достарым' : language === 'en' ? 'My friends' : 'Мои друзья'}</h3>
              {friends.sort((a, b) => b.level - a.level).map((u, i) => (
                <div key={u.id} className="glass-card p-4 rounded-2xl flex items-center gap-3">
                  {i === 0 && <Trophy size={18} className="text-warning shrink-0" />}
                  {i === 1 && <Star size={18} className="text-gray-400 shrink-0" />}
                  {i > 1 && <span className="text-muted-foreground text-sm w-5 text-center shrink-0">#{i + 1}</span>}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {u.username[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white text-sm truncate">{u.username}</p>
                    <p className="text-xs text-muted-foreground">{u.grade} {language === 'kz' ? 'сынып' : language === 'en' ? 'grade' : 'класс'}</p>
                  </div>
                  <LevelBadge level={u.level} />
                  <button onClick={() => removeFriend(u.id)} className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {tab === 'find' && (
        <div className="space-y-4">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder={language === 'kz' ? 'Пайдаланушы атын іздеу...' : language === 'en' ? 'Search username...' : 'Поиск по имени...'}
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all" />
          </div>
          <div className="space-y-2">
            {filtered.length === 0 && (
              <p className="text-center text-muted-foreground py-8 text-sm">
                {language === 'kz' ? 'Пайдаланушылар табылмады' : language === 'en' ? 'No users found' : 'Пользователи не найдены'}
              </p>
            )}
            {filtered.map(u => (
              <UserCard key={u.id} u={u} actions={
                u.status === 'pending' ? (
                  <span className="text-xs text-muted-foreground px-2 py-1 rounded-lg bg-white/5">{language === 'kz' ? 'Жіберілді' : language === 'en' ? 'Sent' : 'Отправлено'}</span>
                ) : (
                  <button onClick={() => sendRequest(u.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-bold hover:bg-primary/20 transition-colors">
                    <UserPlus size={14} /> {t.addFriend}
                  </button>
                )
              } />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
