import React, { useState } from 'react';
import { useGetTutoringServices, useBookTutoring } from '@workspace/api-client-react';
import { GraduationCap, Star, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';

export default function Tutoring() {
  const { language } = useAppStore();
  const t = translations[language];
  const { data: services, isLoading } = useGetTutoringServices();
  const bookMutation = useBookTutoring();
  const { toast } = useToast();
  const [booked, setBooked] = useState<number[]>([]);

  const handleBook = async (serviceId: number) => {
    try {
      await bookMutation.mutateAsync({ data: { serviceId, date: new Date().toISOString(), duration: 1, notes: '' } });
      setBooked(prev => [...prev, serviceId]);
      toast({ title: language === 'kz' ? 'Сәтті!' : language === 'en' ? 'Success!' : 'Успешно!', description: language === 'kz' ? 'Сабақ брондалды.' : language === 'en' ? 'Session booked.' : 'Занятие забронировано.' });
    } catch {
      toast({ title: language === 'kz' ? 'Қате' : language === 'en' ? 'Error' : 'Ошибка', description: language === 'kz' ? 'Кіріңіз.' : language === 'en' ? 'Please log in.' : 'Войдите в аккаунт.', variant: 'destructive' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
      {/* Disclaimer */}
      <div className="mb-8 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
        <AlertTriangle className="text-amber-400 shrink-0 mt-0.5" size={20} />
        <p className="text-amber-200 text-sm">{t.tutoringDisclaimer}</p>
      </div>

      <div className="text-center mb-10">
        <div className="w-14 h-14 mx-auto bg-gradient-to-br from-accent to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-accent/20 mb-4">
          <GraduationCap className="text-white w-7 h-7" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-3">
          {language === 'kz' ? 'MathKZ Репетиторлары' : language === 'en' ? 'MathKZ Tutors' : 'Репетиторы MathKZ'}
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
          {language === 'kz' ? 'ҰБТ-ға, олимпиадаға дайындалу үшін жеке онлайн сабақтар.' : language === 'en' ? 'Individual online sessions for ENT prep, olympiads and grade improvement.' : 'Индивидуальные онлайн-занятия для подготовки к ЕНТ, олимпиадам и улучшения оценок.'}
        </p>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="glass-card h-72 rounded-3xl animate-pulse"></div>)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
          {services?.map(service => (
            <div key={service.id} className="glass-card rounded-3xl p-5 flex flex-col group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-28 h-28 bg-accent/10 rounded-full blur-3xl group-hover:bg-accent/20 transition-colors pointer-events-none"></div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center font-bold text-white text-lg shrink-0">
                  {service.tutorName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">{service.tutorName}</h3>
                  <div className="flex items-center gap-1 text-xs text-warning">
                    <Star size={12} className="fill-warning" /> {service.rating} {t.rating}
                  </div>
                </div>
              </div>
              <h4 className="text-base font-bold text-white mb-2">{service.name}</h4>
              <p className="text-xs text-muted-foreground mb-4 flex-1 leading-relaxed">{service.description}</p>
              <div className="space-y-1.5 mb-4">
                <div className="flex items-center gap-2 text-xs text-gray-300">
                  <CheckCircle2 size={14} className="text-success shrink-0" />
                  <span className="truncate">{t.subjects_label}: {service.subjects.join(', ')}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-300">
                  <Clock size={14} className="text-primary shrink-0" />
                  <span>60 {language === 'kz' ? 'минут' : language === 'en' ? 'minutes' : 'минут'}</span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/10 mt-auto">
                <div>
                  <p className="text-xs text-muted-foreground">{language === 'kz' ? 'Бағасы' : language === 'en' ? 'Price' : 'Стоимость'}</p>
                  <p className="text-lg font-bold text-white">{service.pricePerHour.toLocaleString()} {t.perHour}</p>
                </div>
                <button onClick={() => handleBook(service.id)} disabled={bookMutation.isPending || booked.includes(service.id)}
                  className={`font-bold px-5 py-2 rounded-xl transition-all text-sm ${booked.includes(service.id) ? 'bg-success/20 text-success border border-success/30' : 'bg-accent hover:bg-accent/90 text-black shadow-lg shadow-accent/20 hover:shadow-accent/40 disabled:opacity-50'}`}>
                  {booked.includes(service.id) ? '✓ ' + (language === 'kz' ? 'Брондалды' : language === 'en' ? 'Booked' : 'Забронировано') : t.bookSession}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
