import React, { useState, useEffect } from 'react';
import { useResponsive } from '@/hooks/useResponsive';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  FileText,
  Download,
  Eye,
  Trash2,
  MoreHorizontal,
  Bot,
  CheckCircle,
  XCircle,
  Clock,
  Cloud,
  Calendar,
  User,
  AlertCircle
} from 'lucide-react';

interface CVRecord {
  id: number;
  cv_identifier: string;
  original_filename: string;
  file_url: string;
  mime_type: string;
  file_size: number;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  candidate_name?: string;
  candidate_email?: string;
  created_at: string;
  updated_at: string;
  processed_data?: any;
}

interface CVManagerProps {
  candidateId?: number;
  showOnlyCandidate?: boolean;
  onCVSelect?: (cv: CVRecord) => void;
}

export function CVManager({ candidateId, showOnlyCandidate, onCVSelect }: CVManagerProps) {
  const { isMobile, isTablet } = useResponsive();
  const [cvs, setCvs] = useState<CVRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCV, setSelectedCV] = useState<CVRecord | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchCVs();
  }, [candidateId]);

  const fetchCVs = async () => {
    try {
      setLoading(true);
      setError(null);

      const url = candidateId 
        ? `/api/cv/list?candidate_id=${candidateId}`
        : '/api/cv/list';

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('auth_token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Error obteniendo lista de CVs');
      }

      const data = await response.json();
      setCvs(data.cvs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (cv: CVRecord) => {
    window.open(cv.file_url, '_blank');
  };

  const handlePreview = (cv: CVRecord) => {
    setSelectedCV(cv);
    setShowPreview(true);
  };

  const handleDelete = async (cv: CVRecord) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este CV?')) {
      return;
    }

    try {
      const response = await fetch(`/api/cv/delete/${cv.cv_identifier}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('auth_token')}`
        }
      });

      if (response.ok) {
        setCvs(prev => prev.filter(c => c.id !== cv.id));
      } else {
        throw new Error('Error eliminando CV');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error eliminando CV');
    }
  };

  const handleReprocess = async (cv: CVRecord) => {
    try {
      const response = await fetch(`/api/cv/process-existing/${cv.cv_identifier}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('auth_token')}`
        }
      });

      if (response.ok) {
        // Actualizar estado del CV
        setCvs(prev => prev.map(c => 
          c.id === cv.id 
            ? { ...c, processing_status: 'processing' }
            : c
        ));
        
        // Refrescar después de un momento
        setTimeout(fetchCVs, 2000);
      } else {
        throw new Error('Error reprocesando CV');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error reprocesando CV');
    }
  };

  const getStatusIcon = (status: CVRecord['processing_status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'processing':
        return <Bot className="w-4 h-4 text-blue-500 animate-pulse" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: CVRecord['processing_status']) => {
    const variants = {
      pending: { variant: 'secondary' as const, label: 'Pendiente' },
      processing: { variant: 'default' as const, label: 'Procesando' },
      completed: { variant: 'default' as const, label: 'Completado' },
      failed: { variant: 'destructive' as const, label: 'Error' }
    };

    const config = variants[status];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType === 'application/pdf') {
      return <FileText className="w-5 h-5 text-red-500" />;
    } else if (mimeType.includes('word')) {
      return <FileText className="w-5 h-5 text-blue-500" />;
    }
    return <FileText className="w-5 h-5 text-gray-500" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      if (!date || isNaN(date.getTime())) {
        return '—';
      }
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return '—';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="w-5 h-5" />
            CVs Almacenados
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4 border rounded-lg">
              <Skeleton className="w-5 h-5" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="w-5 h-5" />
            CVs Almacenados
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button onClick={fetchCVs} className="mt-4">
            Reintentar
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (cvs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="w-5 h-5" />
            CVs Almacenados
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Cloud className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-500 mb-4">
            {candidateId ? 'Este candidato no tiene CVs almacenados' : 'No hay CVs almacenados'}
          </p>
          <Button variant="outline" onClick={fetchCVs}>
            Actualizar
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Cloud className="w-5 h-5" />
              CVs Almacenados ({cvs.length})
            </span>
            <Button variant="outline" size="sm" onClick={fetchCVs}>
              Actualizar
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isMobile ? (
            // Vista móvil: Cards
            <div className="space-y-4">
              {cvs.map((cv) => (
                <div key={cv.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {getFileIcon(cv.mime_type)}
                      <div>
                        <p className="font-medium text-sm truncate">
                          {cv.original_filename}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatFileSize(cv.file_size)} • {formatDate(cv.created_at)}
                        </p>
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handlePreview(cv)}>
                          <Eye className="w-4 h-4 mr-2" />
                          Ver
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownload(cv)}>
                          <Download className="w-4 h-4 mr-2" />
                          Descargar
                        </DropdownMenuItem>
                        {cv.processing_status === 'failed' && (
                          <DropdownMenuItem onClick={() => handleReprocess(cv)}>
                            <Bot className="w-4 h-4 mr-2" />
                            Reprocesar
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem 
                          onClick={() => handleDelete(cv)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(cv.processing_status)}
                      {getStatusBadge(cv.processing_status)}
                    </div>
                    
                    {cv.candidate_name && (
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <User className="w-3 h-3" />
                        {cv.candidate_name}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // Vista desktop: Tabla
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Archivo</TableHead>
                  <TableHead>Candidato</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Tamaño</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cvs.map((cv) => (
                  <TableRow key={cv.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {getFileIcon(cv.mime_type)}
                        <span className="font-medium">{cv.original_filename}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {cv.candidate_name ? (
                        <div>
                          <p className="font-medium">{cv.candidate_name}</p>
                          {cv.candidate_email && (
                            <p className="text-sm text-gray-500">{cv.candidate_email}</p>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-500">Sin asociar</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(cv.processing_status)}
                        {getStatusBadge(cv.processing_status)}
                      </div>
                    </TableCell>
                    <TableCell>{formatFileSize(cv.file_size)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Calendar className="w-3 h-3" />
                        {formatDate(cv.created_at)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handlePreview(cv)}>
                            <Eye className="w-4 h-4 mr-2" />
                            Ver
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownload(cv)}>
                            <Download className="w-4 h-4 mr-2" />
                            Descargar
                          </DropdownMenuItem>
                          {cv.processing_status === 'failed' && (
                            <DropdownMenuItem onClick={() => handleReprocess(cv)}>
                              <Bot className="w-4 h-4 mr-2" />
                              Reprocesar
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem 
                            onClick={() => handleDelete(cv)}
                            className="text-red-600"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Modal de vista previa */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent size="xl" className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Vista Previa: {selectedCV?.original_filename}
            </DialogTitle>
          </DialogHeader>
          
          {selectedCV && (
            <div className="space-y-6">
              {/* Información del archivo */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Información del Archivo</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Nombre:</span>
                      <p>{selectedCV.original_filename}</p>
                    </div>
                    <div>
                      <span className="font-medium">Tamaño:</span>
                      <p>{formatFileSize(selectedCV.file_size)}</p>
                    </div>
                    <div>
                      <span className="font-medium">Tipo:</span>
                      <p>{selectedCV.mime_type}</p>
                    </div>
                    <div>
                      <span className="font-medium">Estado:</span>
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusIcon(selectedCV.processing_status)}
                        {getStatusBadge(selectedCV.processing_status)}
                      </div>
                    </div>
                    <div>
                      <span className="font-medium">Subido:</span>
                      <p>{formatDate(selectedCV.created_at)}</p>
                    </div>
                    <div>
                      <span className="font-medium">Actualizado:</span>
                      <p>{formatDate(selectedCV.updated_at)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Acciones */}
              <div className="flex gap-3">
                <Button onClick={() => handleDownload(selectedCV)}>
                  <Download className="w-4 h-4 mr-2" />
                  Descargar CV
                </Button>
                
                {selectedCV.processing_status === 'failed' && (
                  <Button variant="outline" onClick={() => handleReprocess(selectedCV)}>
                    <Bot className="w-4 h-4 mr-2" />
                    Reprocesar con IA
                  </Button>
                )}
              </div>

              {/* Datos procesados por IA */}
              {selectedCV.processed_data && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bot className="w-5 h-5" />
                      Datos Extraídos por IA
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-xs bg-gray-50 p-4 rounded overflow-auto max-h-60">
                      {JSON.stringify(selectedCV.processed_data, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

