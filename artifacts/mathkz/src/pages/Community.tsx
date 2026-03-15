import React, { useState } from 'react';
import { useGetCommunityPosts, useCreateCommunityPost, useLikePost, useGetMe } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Heart, Plus, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function Community() {
  const { data: posts, isLoading } = useGetCommunityPosts();
  const { data: user } = useGetMe({ query: { retry: false } });
  const createMutation = useCreateCommunityPost();
  const likeMutation = useLikePost();
  const queryClient = useQueryClient();

  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;
    
    try {
      await createMutation.mutateAsync({
        data: { title: newTitle, content: newContent, tags: ['Вопрос'] }
      });
      setIsCreating(false);
      setNewTitle('');
      setNewContent('');
      queryClient.invalidateQueries({ queryKey: ['/api/community/posts'] });
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (id: number) => {
    try {
      await likeMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: ['/api/community/posts'] });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <MessageSquare className="text-primary w-8 h-8" />
          <h1 className="text-3xl font-display font-bold text-white">Сообщество</h1>
        </div>
        <button 
          onClick={() => setIsCreating(!isCreating)}
          className="bg-white/10 hover:bg-white/20 text-white font-medium px-4 py-2 rounded-xl flex items-center gap-2 border border-white/10 transition-colors"
        >
          {isCreating ? 'Отмена' : <><Plus size={18} /> Задать вопрос</>}
        </button>
      </div>

      {isCreating && (
        <div className="glass-card p-6 rounded-3xl mb-8 border border-primary/30">
          <h3 className="text-xl font-bold text-white mb-4">Новый пост</h3>
          {!user ? (
            <p className="text-warning">Войдите в аккаунт, чтобы писать сообщения.</p>
          ) : (
            <form onSubmit={handleCreate} className="space-y-4">
              <input 
                type="text" 
                placeholder="Заголовок вопроса..."
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary focus:outline-none"
              />
              <textarea 
                placeholder="Подробно опишите, с чем у вас возникли трудности..."
                value={newContent}
                onChange={e => setNewContent(e.target.value)}
                rows={4}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary focus:outline-none resize-none"
              />
              <div className="flex justify-end">
                <button 
                  type="submit"
                  disabled={createMutation.isPending || !newTitle || !newContent}
                  className="bg-primary text-white font-bold px-6 py-2.5 rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {createMutation.isPending && <Loader2 className="animate-spin w-4 h-4" />}
                  Опубликовать
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="space-y-4">
        {isLoading ? (
           <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>
        ) : posts?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground glass-card rounded-3xl">Пока нет постов. Будьте первыми!</div>
        ) : (
          posts?.map(post => (
            <div key={post.id} className="glass-card p-5 rounded-2xl flex gap-4">
              <div className="flex flex-col items-center gap-1 min-w-[60px]">
                <button 
                  onClick={() => handleLike(post.id)}
                  disabled={likeMutation.isPending}
                  className="p-2 rounded-xl bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Heart size={20} />
                </button>
                <span className="text-sm font-bold text-white">{post.likes}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                   <span className="text-sm font-bold text-accent">{post.authorName}</span>
                   <span className="text-xs text-muted-foreground">• {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: ru })}</span>
                </div>
                <h4 className="text-lg font-bold text-white mb-2">{post.title}</h4>
                <p className="text-muted-foreground text-sm whitespace-pre-wrap leading-relaxed">{post.content}</p>
                {post.tags && post.tags.length > 0 && (
                  <div className="flex gap-2 mt-4">
                    {post.tags.map(tag => (
                      <span key={tag} className="px-2 py-1 rounded bg-white/5 text-xs text-muted-foreground border border-white/5">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
