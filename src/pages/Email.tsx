import { Layout } from "@/components/layout/Layout";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Send, Reply, Forward, Trash2, Star, Search, Filter, Paperclip, MoreVertical, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { useNotifications } from "@/hooks/useApiQueries";

interface Email {
  id: string;
  from: {
    name: string;
    email: string;
    avatar?: string;
  };
  to: string[];
  subject: string;
  preview: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  isStarred: boolean;
  hasAttachment: boolean;
  labels: string[];
}

const emails: Email[] = [
  {
    id: "1",
    from: { name: "Ana García", email: "ana@email.com" },
    to: ["recruiter@zennocrm.com"],
    subject: "Re: Posición Frontend Developer - Consultas adicionales",
    preview: "Hola! Gracias por contactarme. Me interesa mucho la posición y tengo algunas preguntas...",
    content: "Hola!\n\nGracias por contactarme sobre la posición de Frontend Developer. Me interesa mucho la oportunidad.\n\nTengo algunas preguntas:\n1. ¿Cuál es el stack tecnológico que utilizan?\n2. ¿El puesto es presencial o remoto?\n3. ¿Cuándo estaría disponible para una entrevista?\n\nEspero su respuesta.\n\nSaludos,\nAna García",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    isRead: false,
    isStarred: true,
    hasAttachment: true,
    labels: ["candidates", "urgent"]
  },
  {
    id: "2",
    from: { name: "Carlos López", email: "carlos@email.com" },
    to: ["recruiter@zennocrm.com"],
    subject: "Aplicación para Backend Developer",
    preview: "Estimado equipo, adjunto mi CV para la posición de Backend Developer...",
    content: "Estimado equipo,\n\nEspero se encuentren bien. Me dirijo a ustedes para aplicar a la posición de Backend Developer que vi publicada.\n\nTengo 5 años de experiencia en desarrollo backend con Node.js, Python y bases de datos.\n\nAdjunto mi CV para su revisión.\n\nGracias por su tiempo.\n\nSaludos,\nCarlos López",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
    isRead: true,
    isStarred: false,
    hasAttachment: true,
    labels: ["candidates"]
  },
  {
    id: "3",
    from: { name: "Sistema Zenno", email: "noreply@zennocrm.com" },
    to: ["admin@zennocrm.com"],
    subject: "Reporte semanal de actividad",
    preview: "Su reporte semanal de actividad está listo. Esta semana procesamos 45 nuevos candidatos...",
    content: "Su reporte semanal está listo.\n\nEstadísticas de la semana:\n- 45 nuevos candidatos\n- 23 entrevistas programadas\n- 8 contrataciones exitosas\n\nPuede ver el reporte completo en el dashboard.",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    isRead: true,
    isStarred: false,
    hasAttachment: false,
    labels: ["reports"]
  }
];

export default function Email() {
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const { data: notificationsData, isLoading, error } = useNotifications();

  const filteredEmails = emails.filter(email => {
    const matchesSearch = email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         email.from.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         email.preview.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesFilter = true;
    if (filter === "unread") matchesFilter = !email.isRead;
    if (filter === "starred") matchesFilter = email.isStarred;
    if (filter === "candidates") matchesFilter = email.labels.includes("candidates");
    
    return matchesSearch && matchesFilter;
  });

  const toggleEmailSelection = (emailId: string) => {
    setSelectedEmails(prev =>
      prev.includes(emailId)
        ? prev.filter(id => id !== emailId)
        : [...prev, emailId]
    );
  };

  const selectedEmailData = selectedEmail ? emails.find(e => e.id === selectedEmail) : null;

  return (
    <Layout>
      <div className="h-full flex flex-col lg:flex-row bg-background">
        {/* Email List */}
        <div className="w-full lg:w-96 border-b lg:border-b-0 lg:border-r border-border bg-gradient-card">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-semibold">Email</h1>
              <Button size="sm" className="bg-gradient-primary">
                <Send className="w-4 h-4 mr-2" />
                Nuevo
              </Button>
            </div>
            
            {/* Error State */}
            {error && (
              <div className="flex items-center gap-3 text-destructive mb-4 p-3 bg-destructive/10 rounded-lg">
                <AlertCircle className="w-4 h-4" />
                <p className="text-sm">Error al cargar los emails</p>
              </div>
            )}
            
            <div className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar emails..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-24">
                  <Filter className="w-4 h-4" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="unread">No leídos</SelectItem>
                  <SelectItem value="starred">Destacados</SelectItem>
                  <SelectItem value="candidates">Candidatos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedEmails.length > 0 && (
              <div className="flex gap-1 mb-4">
                <Button variant="outline" size="sm">
                  <Trash2 className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Star className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Mail className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          <div className="overflow-y-auto h-full">
            {filteredEmails.map((email, index) => (
              <motion.div
                key={email.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 border-b border-border cursor-pointer transition-colors hover:bg-secondary/50 ${
                  selectedEmail === email.id ? 'bg-primary/5' : ''
                } ${!email.isRead ? 'bg-accent/20' : ''}`}
                onClick={() => setSelectedEmail(email.id)}
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={selectedEmails.includes(email.id)}
                    onCheckedChange={() => toggleEmailSelection(email.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  
                  <Avatar className="w-8 h-8 shrink-0">
                    <AvatarImage src={email.from.avatar} />
                    <AvatarFallback className="text-xs">
                      {email.from.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className={`text-sm truncate ${!email.isRead ? 'font-semibold' : 'font-medium'}`}>
                        {email.from.name}
                      </h3>
                      <div className="flex items-center gap-1">
                        {email.isStarred && <Star className="w-3 h-3 text-warning fill-current" />}
                        {email.hasAttachment && <Paperclip className="w-3 h-3 text-muted-foreground" />}
                        <span className="text-xs text-muted-foreground">
                          {email.timestamp.toLocaleTimeString('es-ES', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </span>
                      </div>
                    </div>
                    
                    <h4 className={`text-sm mb-1 truncate ${!email.isRead ? 'font-semibold' : ''}`}>
                      {email.subject}
                    </h4>
                    
                    <p className="text-xs text-muted-foreground truncate">
                      {email.preview}
                    </p>
                    
                    <div className="flex gap-1 mt-2">
                      {email.labels.map(label => (
                        <Badge key={label} variant="secondary" className="text-xs">
                          {label}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Email Content */}
        <div className="flex-1 flex flex-col">
          {selectedEmailData ? (
            <div className="h-full flex flex-col">
              {/* Email Header */}
              <div className="p-4 border-b border-border bg-gradient-card">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={selectedEmailData.from.avatar} />
                      <AvatarFallback>
                        {selectedEmailData.from.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h2 className="font-semibold">{selectedEmailData.from.name}</h2>
                      <p className="text-sm text-muted-foreground">{selectedEmailData.from.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Reply className="w-4 h-4 mr-2" />
                      Responder
                    </Button>
                    <Button variant="outline" size="sm">
                      <Forward className="w-4 h-4 mr-2" />
                      Reenviar
                    </Button>
                    <Button variant="outline" size="sm">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <h1 className="text-lg font-semibold mb-2">{selectedEmailData.subject}</h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Para: {selectedEmailData.to.join(', ')}</span>
                  <span>
                    {selectedEmailData.timestamp.toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>

              {/* Email Body */}
              <div className="flex-1 p-6 overflow-y-auto">
                <div className="prose prose-sm max-w-none">
                  <div className="whitespace-pre-wrap text-foreground">
                    {selectedEmailData.content}
                  </div>
                </div>

                {selectedEmailData.hasAttachment && (
                  <div className="mt-6 p-4 border border-border rounded-lg">
                    <h4 className="font-medium mb-2">Archivos adjuntos</h4>
                    <div className="flex items-center gap-2">
                      <Paperclip className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">curriculum-vitae.pdf</span>
                      <Button variant="outline" size="sm">Descargar</Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Reply Area */}
              <div className="p-4 border-t border-border">
                <Textarea
                  placeholder="Escribe tu respuesta..."
                  className="mb-4 min-h-24"
                />
                <div className="flex justify-between">
                  <Button variant="outline">
                    <Paperclip className="w-4 h-4 mr-2" />
                    Adjuntar
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="outline">Guardar borrador</Button>
                    <Button className="bg-gradient-primary">
                      <Send className="w-4 h-4 mr-2" />
                      Enviar
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Mail className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Selecciona un email</h3>
                <p className="text-muted-foreground">
                  Elige un email de la lista para ver su contenido
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}