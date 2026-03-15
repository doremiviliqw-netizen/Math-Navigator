import React from 'react';
import { useGetTutoringServices, useBookTutoring } from '@workspace/api-client-react';
import { GraduationCap, Star, Clock, CreditCard, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast'; // We assume shadcn toast is available based on structure

export default function Tutoring() {
  const { data: services, isLoading } = useGetTutoringServices();
  const bookMutation = useBookTutoring();
  const { toast } = useToast();

  const handleBook = async (serviceId: number) => {
    try {
      // Hardcoded date for demo, in real app open a modal with calendar
      await bookMutation.mutateAsync({
        data: {
          serviceId,
          date: new Date().toISOString(),
          duration: 1,
          notes: "Хочу подтянуть алгебру"
        }
      });
      toast({
        title: "Успешно!",
        description: "Занятие забронировано. Ожидайте подтверждения репетитора.",
      });
    } catch (err) {
      toast({
        title: "Ошибка",
        description: "Не удалось забронировать занятие. Войдите в аккаунт.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 mx-auto bg-gradient-to-br from-accent to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-accent/20 mb-4">
          <GraduationCap className="text-white w-8 h-8" />
        </div>
        <h1 className="text-4xl font-display font-bold text-white mb-4">Репетиторы MathKZ</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">Индивидуальные онлайн-занятия с лучшими преподавателями. Подготовка к ЕНТ, олимпиадам и повышение успеваемости.</p>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="glass-card h-80 rounded-3xl animate-pulse"></div>)}
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {services?.map(service => (
            <div key={service.id} className="glass-card rounded-3xl p-6 flex flex-col group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl group-hover:bg-accent/20 transition-colors"></div>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center font-bold text-white border border-white/20">
                  {service.tutorName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-white">{service.tutorName}</h3>
                  <div className="flex items-center gap-1 text-sm text-warning">
                    <Star size={14} className="fill-warning" /> {service.rating}
                  </div>
                </div>
              </div>
              
              <h4 className="text-lg font-bold text-white mb-2">{service.name}</h4>
              <p className="text-sm text-muted-foreground mb-6 flex-1">{service.description}</p>
              
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <CheckCircle2 size={16} className="text-success" />
                  <span>Темы: {service.subjects.join(', ')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <Clock size={16} className="text-primary" />
                  <span>Урок: 60 минут</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-4 border-t border-white/10 mt-auto">
                <div>
                  <p className="text-xs text-muted-foreground">Стоимость</p>
                  <p className="text-xl font-bold text-white flex items-center gap-1">
                    {service.pricePerHour.toLocaleString()} ₸
                  </p>
                </div>
                <button 
                  onClick={() => handleBook(service.id)}
                  disabled={bookMutation.isPending}
                  className="bg-accent hover:bg-accent/90 text-black font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-accent/20 hover:shadow-accent/40 transition-all disabled:opacity-50"
                >
                  Записаться
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
