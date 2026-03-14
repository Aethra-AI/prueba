import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layout } from "@/components/layout/Layout";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Users,
  User,
  Briefcase,
  AlertCircle,
  CheckCircle,
  XCircle,
  Filter,
  Search
} from 'lucide-react';
import { safeFormatDate, safeFormatDateTime } from '@/lib/date';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api-client';
import { toast } from 'sonner';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface Reminder {
  id: string;
  title: string;
  description?: string;
  date: string;
  time: string;
  type: 'personal' | 'team' | 'general';
  created_by: string;
  assigned_to?: string[];
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
}

interface Interview {
  id: string;
  candidate_id: string;
  candidate_name: string;
  vacancy_id: string;
  vacancy_title: string;
  date: string;
  time: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  notes?: string;
  interviewer?: string;
}

interface DayEvents {
  date: string;
  reminders: Reminder[];
  interviews: Interview[];
  activities: Activity[];
}

interface Activity {
  id: string;
  type: 'application' | 'interview' | 'hired' | 'rejected' | 'other';
  description: string;
  candidate_name?: string;
  vacancy_title?: string;
  timestamp: string;
  user_id: string;
  user_name: string;
}

export default function Calendar() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [dayEvents, setDayEvents] = useState<DayEvents | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateReminder, setShowCreateReminder] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'reminders' | 'interviews' | 'activities'>('all');

  // Estados para crear recordatorio
  const [newReminder, setNewReminder] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    type: 'personal' as 'personal' | 'team' | 'general',
    priority: 'medium' as 'low' | 'medium' | 'high',
    assigned_to: [] as string[]
  });

  // Obtener datos del calendario
  useEffect(() => {
    fetchCalendarData();
  }, [currentDate, user]);

  const fetchCalendarData = async () => {
    try {
      setLoading(true);
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;

      const [remindersRes, interviewsRes, activitiesRes] = await Promise.all([
        apiClient.getCalendarReminders(year, month),
        apiClient.getCalendarInterviews(year, month),
        apiClient.getCalendarActivities(year, month)
      ]);

      setReminders(remindersRes.data || []);
      setInterviews(interviewsRes.data || []);
      setActivities(activitiesRes.data || []);
    } catch (error) {
      console.error('Error fetching calendar data:', error);
      toast.error('Error al cargar los datos del calendario');
    } finally {
      setLoading(false);
    }
  };

  const getEventsForDate = (date: string) => {
    const dayReminders = reminders.filter(r => r.date === date);
    const dayInterviews = interviews.filter(i => i.date === date);
    const dayActivities = activities.filter(a => a.timestamp.startsWith(date));
    
    return {
      reminders: dayReminders,
      interviews: dayInterviews,
      activities: dayActivities
    };
  };

  // Generar días del mes
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    // Generar 42 días (6 semanas)
    for (let i = 0; i < 42; i++) {
      const dayEvents = getEventsForDate(current.toISOString().split('T')[0]);
      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        isToday: current.toDateString() === new Date().toDateString(),
        events: dayEvents
      });
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  }, [currentDate, reminders, interviews, activities]);

  const handleDateClick = async (date: string) => {
    setSelectedDate(date);
    const events = getEventsForDate(date);
    setDayEvents({
      date,
      reminders: events.reminders,
      interviews: events.interviews,
      activities: events.activities
    });
  };

  const handleCreateReminder = async () => {
    try {
      await apiClient.createCalendarReminder({
        ...newReminder,
        assigned_to: newReminder.type === 'personal' ? [user?.id] : newReminder.assigned_to
      });

      toast.success('Recordatorio creado exitosamente');
      setShowCreateReminder(false);
      setNewReminder({
        title: '',
        description: '',
        date: '',
        time: '',
        type: 'personal',
        priority: 'medium',
        assigned_to: []
      });
      fetchCalendarData();
    } catch (error) {
      console.error('Error creating reminder:', error);
      toast.error('Error al crear el recordatorio');
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'application': return <Briefcase className="w-3 h-3" />;
      case 'interview': return <Clock className="w-3 h-3" />;
      case 'hired': return <CheckCircle className="w-3 h-3" />;
      case 'rejected': return <XCircle className="w-3 h-3" />;
      default: return <AlertCircle className="w-3 h-3" />;
    }
  };

  const filteredEvents = useMemo(() => {
    if (filterType === 'all') return { reminders, interviews, activities };
    if (filterType === 'reminders') return { reminders, interviews: [], activities: [] };
    if (filterType === 'interviews') return { reminders: [], interviews, activities: [] };
    if (filterType === 'activities') return { reminders: [], interviews: [], activities };
    return { reminders, interviews, activities };
  }, [filterType, reminders, interviews, activities]);

  return (
    <Layout>
      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
        {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">Calendario</h1>
          <p className="text-muted-foreground text-sm lg:text-base">
            Gestiona recordatorios, entrevistas y actividades diarias
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setShowCreateReminder(true)}
            className="flex items-center gap-2 w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Nuevo Recordatorio</span>
            <span className="sm:hidden">Nuevo</span>
          </Button>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <Card>
        <CardContent className="p-3 lg:p-4">
          <div className="flex flex-col sm:flex-row gap-3 lg:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Buscar eventos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filtrar por tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los eventos</SelectItem>
                <SelectItem value="reminders">Recordatorios</SelectItem>
                <SelectItem value="interviews">Entrevistas</SelectItem>
                <SelectItem value="activities">Actividades</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Calendario */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              {currentDate.toLocaleDateString('es-ES', { 
                month: 'long', 
                year: 'numeric' 
              }).charAt(0).toUpperCase() + 
              currentDate.toLocaleDateString('es-ES', { 
                month: 'long', 
                year: 'numeric' 
              }).slice(1)}
            </CardTitle>
            
            <div className="flex items-center gap-1 lg:gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigateMonth('prev')}
                className="h-8 w-8 lg:h-10 lg:w-10"
              >
                <ChevronLeft className="w-3 h-3 lg:w-4 lg:h-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => setCurrentDate(new Date())}
                className="text-xs lg:text-sm px-2 lg:px-4"
              >
                Hoy
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigateMonth('next')}
                className="h-8 w-8 lg:h-10 lg:w-10"
              >
                <ChevronRight className="w-3 h-3 lg:w-4 lg:h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Días de la semana */}
          <div className="grid grid-cols-7 gap-0.5 lg:gap-1 mb-2">
            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
              <div key={day} className="p-1 lg:p-2 text-center text-xs lg:text-sm font-medium text-muted-foreground">
                {day}
        </div>
            ))}
          </div>

          {/* Días del mes */}
          <div className="grid grid-cols-7 gap-0.5 lg:gap-1">
            {calendarDays.map((day, index) => {
              const hasEvents = day.events.reminders.length > 0 || 
                               day.events.interviews.length > 0 || 
                               day.events.activities.length > 0;
              
              return (
            <motion.div
                  key={index}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    relative min-h-[60px] lg:min-h-[80px] p-1 lg:p-2 border rounded-lg cursor-pointer transition-colors
                    ${day.isCurrentMonth ? 'bg-background hover:bg-muted/50' : 'bg-muted/30 text-muted-foreground'}
                    ${day.isToday ? 'ring-2 ring-primary' : ''}
                  `}
                  onClick={() => handleDateClick(day.date.toISOString().split('T')[0])}
                >
                  <div className="text-xs lg:text-sm font-medium mb-1">
                    {day.date.getDate()}
                          </div>
                  
                  {/* Eventos */}
                  <div className="space-y-0.5 lg:space-y-1">
                    {day.events.reminders.slice(0, 2).map((reminder, idx) => (
                      <div
                        key={idx}
                        className={`w-2 h-2 rounded-full ${getPriorityColor(reminder.priority)}`}
                        title={reminder.title}
                      />
                    ))}
                    {day.events.interviews.slice(0, 2).map((interview, idx) => (
                      <div
                        key={idx}
                        className="w-2 h-2 rounded-full bg-blue-500"
                        title={`Entrevista: ${interview.candidate_name}`}
                      />
                    ))}
                    {day.events.activities.slice(0, 2).map((activity, idx) => (
                      <div
                        key={idx}
                        className="w-2 h-2 rounded-full bg-green-500"
                        title={activity.description}
                      />
                    ))}
                    
                    {(day.events.reminders.length + day.events.interviews.length + day.events.activities.length) > 3 && (
                      <div className="text-xs text-muted-foreground">
                        +{day.events.reminders.length + day.events.interviews.length + day.events.activities.length - 3}
                            </div>
                          )}
                            </div>
                        </motion.div>
              );
            })}
                    </div>
                </CardContent>
              </Card>

      {/* Modal de eventos del día */}
      <Dialog open={!!selectedDate} onOpenChange={() => setSelectedDate(null)}>
        <DialogContent className="max-w-[95vw] sm:max-w-2xl lg:max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Eventos del {selectedDate && safeFormatDate(selectedDate, 'es-ES', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </DialogTitle>
          </DialogHeader>
          
          {dayEvents && (
            <div className="space-y-6">
              {/* Entrevistas */}
              {dayEvents.interviews.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Entrevistas ({dayEvents.interviews.length})
                  </h3>
                  <div className="space-y-2">
                    {dayEvents.interviews.map((interview) => (
                      <Card key={interview.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium">{interview.candidate_name}</div>
                              <div className="text-sm text-muted-foreground">
                                {interview.vacancy_title} - {interview.time}
                              </div>
                              {interview.interviewer && (
                                <div className="text-sm text-muted-foreground">
                                  Entrevistador: {interview.interviewer}
                        </div>
                              )}
                      </div>
                            <Badge variant={
                              interview.status === 'completed' ? 'default' :
                              interview.status === 'cancelled' ? 'destructive' :
                              'secondary'
                            }>
                              {interview.status}
                            </Badge>
                  </div>
                </CardContent>
              </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Recordatorios */}
              {dayEvents.reminders.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Recordatorios ({dayEvents.reminders.length})
                  </h3>
                  <div className="space-y-2">
                    {dayEvents.reminders.map((reminder) => (
                      <Card key={reminder.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium">{reminder.title}</div>
                              {reminder.description && (
                                <div className="text-sm text-muted-foreground">
                                  {reminder.description}
                                </div>
                              )}
                              <div className="text-sm text-muted-foreground">
                                {reminder.time} - {reminder.type}
                        </div>
                  </div>
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full ${getPriorityColor(reminder.priority)}`} />
                              <Badge variant={
                                reminder.status === 'completed' ? 'default' :
                                reminder.status === 'cancelled' ? 'destructive' :
                                'secondary'
                              }>
                                {reminder.status}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Actividades */}
              {dayEvents.activities.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Actividades ({dayEvents.activities.length})
                  </h3>
                  <div className="space-y-2">
                    {dayEvents.activities.map((activity) => (
                      <Card key={activity.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            {getActivityIcon(activity.type)}
                            <div className="flex-1">
                              <div className="font-medium">{activity.description}</div>
                              <div className="text-sm text-muted-foreground">
                                {activity.user_name} - {safeFormatDateTime(activity.timestamp, 'es-ES', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {dayEvents.interviews.length === 0 && dayEvents.reminders.length === 0 && dayEvents.activities.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No hay eventos para este día
                </div>
              )}
                    </div>
                  )}
        </DialogContent>
      </Dialog>

      {/* Modal para crear recordatorio */}
      <Dialog open={showCreateReminder} onOpenChange={setShowCreateReminder}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Crear Recordatorio</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-3 lg:space-y-4">
            <div>
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                value={newReminder.title}
                onChange={(e) => setNewReminder(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Título del recordatorio"
              />
            </div>

            <div>
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                value={newReminder.description}
                onChange={(e) => setNewReminder(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Descripción del recordatorio"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Fecha</Label>
                <Input
                  id="date"
                  type="date"
                  value={newReminder.date}
                  onChange={(e) => setNewReminder(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="time">Hora</Label>
                <Input
                  id="time"
                  type="time"
                  value={newReminder.time}
                  onChange={(e) => setNewReminder(prev => ({ ...prev, time: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type">Tipo</Label>
                <Select
                  value={newReminder.type}
                  onValueChange={(value: 'personal' | 'team' | 'general') => 
                    setNewReminder(prev => ({ ...prev, type: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="personal">Personal</SelectItem>
                    <SelectItem value="team">Equipo</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="priority">Prioridad</Label>
                <Select
                  value={newReminder.priority}
                  onValueChange={(value: 'low' | 'medium' | 'high') => 
                    setNewReminder(prev => ({ ...prev, priority: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Baja</SelectItem>
                    <SelectItem value="medium">Media</SelectItem>
                    <SelectItem value="high">Alta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowCreateReminder(false)}
              >
                Cancelar
              </Button>
              <Button onClick={handleCreateReminder}>
                Crear Recordatorio
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </Layout>
  );
}