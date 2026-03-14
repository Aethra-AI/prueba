import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useResponsive } from "@/hooks/useResponsive";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  Users,
  UserPlus,
  UserCheck,
  AlertTriangle,
  Download,
  Eye,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";
import { getApiUrl } from "@/config/environment";

interface CVUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (results: CVUploadResults) => void;
}

interface FileWithPreview {
  file: File;
  id: string;
  preview?: string;
  status: 'pending' | 'processing' | 'success' | 'error';
  error?: string;
}

interface DuplicateInfo {
  email: string;
  nombre_completo: string;
  id_afiliado: number;
  fecha_registro: string;
  action: 'update' | 'skip';
}

interface CVUploadResults {
  job_id: string;
  total_files: number;
  processed: number;
  successful: number;
  errors: number;
  duplicates: number;
  results: Array<{
    action: 'created' | 'updated';
    candidate_id: number;
    candidate: any;
    status: 'success' | 'failed';
  }>;
}

export function CVUploadModal({ isOpen, onClose, onSuccess }: CVUploadModalProps) {
  const { isMobile, isTablet } = useResponsive();
  const [uploadMode, setUploadMode] = useState<'single' | 'mass'>('single');
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateInfo[]>([]);
  const [processingStatus, setProcessingStatus] = useState<'idle' | 'processing' | 'completed' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [jobId, setJobId] = useState<string | null>(null);
  const [results, setResults] = useState<CVUploadResults | null>(null);
  const [showDuplicates, setShowDuplicates] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Limpiar estado al cerrar modal
  useEffect(() => {
    if (!isOpen) {
      setFiles([]);
      setDuplicates([]);
      setProcessingStatus('idle');
      setProgress(0);
      setJobId(null);
      setResults(null);
      setShowDuplicates(false);
    }
  }, [isOpen]);

  const handleFileSelect = useCallback((selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    const newFiles: FileWithPreview[] = [];
    
    Array.from(selectedFiles).forEach((file) => {
      // Validar tipo de archivo
      const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword',
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/bmp'
      ];

      if (!allowedTypes.includes(file.type)) {
        toast.error(`Tipo de archivo no soportado: ${file.name}`);
        return;
      }

      // Validar tamaño (máximo 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`Archivo muy grande: ${file.name} (máximo 10MB)`);
        return;
      }

      const fileWithPreview: FileWithPreview = {
        file,
        id: Math.random().toString(36).substr(2, 9),
        status: 'pending'
      };

      // Generar preview para imágenes
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          fileWithPreview.preview = e.target?.result as string;
        };
        reader.readAsDataURL(file);
      }

      newFiles.push(fileWithPreview);
    });

    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const removeFile = useCallback((fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFiles = e.dataTransfer.files;
    handleFileSelect(droppedFiles);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const checkDuplicates = async (candidates: any[]) => {
    try {
      const response = await apiClient.request('/api/candidates/check-duplicates', {
        method: 'POST',
        body: JSON.stringify({ candidates })
      });

      if (response.success) {
        const duplicateData = response.duplicates.map((dup: any) => ({
          ...dup,
          action: 'update' as const
        }));
        setDuplicates(duplicateData);
        setShowDuplicates(true);
        return duplicateData;
      }
    } catch (error) {
      console.error('Error checking duplicates:', error);
      toast.error('Error verificando duplicados');
    }
    return [];
  };

  const handleDuplicateAction = (email: string, action: 'update' | 'skip') => {
    setDuplicates(prev => 
      prev.map(dup => 
        dup.email === email ? { ...dup, action } : dup
      )
    );
  };

  const processFiles = async () => {
    if (files.length === 0) {
      toast.error('No hay archivos para procesar');
      return;
    }

    setProcessingStatus('processing');
    setProgress(0);

    try {
      // Crear FormData
      const formData = new FormData();
      files.forEach((fileWithPreview) => {
        formData.append('files', fileWithPreview.file);
      });

      // Subir archivos usando fetch directo con el token
      const token = sessionStorage.getItem('auth_token') || localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('access_token');
      
      console.log('Buscando token en localStorage...');
      console.log('auth_token:', sessionStorage.getItem('auth_token'));
      console.log('token:', localStorage.getItem('token'));
      console.log('authToken:', localStorage.getItem('authToken'));
      console.log('access_token:', localStorage.getItem('access_token'));
      
      if (!token) {
        console.error('No se encontró token en localStorage');
        throw new Error('No hay token de autenticación. Por favor, inicia sesión nuevamente.');
      }

      console.log('Token encontrado:', token.substring(0, 20) + '...');
      
      const uploadResponse = await fetch(`${getApiUrl()}/api/cv/upload-to-oci`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        },
        body: formData
      });

      console.log('Response status:', uploadResponse.status);
      console.log('Response headers:', uploadResponse.headers);

      if (!uploadResponse.ok) {
        let errorMessage = 'Error subiendo archivos';
        try {
          const errorData = await uploadResponse.json();
          errorMessage = errorData.error || errorMessage;
          console.error('Error response:', errorData);
        } catch (e) {
          console.error('Error parsing error response:', e);
        }
        throw new Error(errorMessage);
      }

      const uploadData = await uploadResponse.json();
      console.log('Upload response:', uploadData);

      if (!uploadData.success) {
        throw new Error(uploadData.error || 'Error subiendo archivos');
      }
      setJobId(uploadData.job_id);

      // Monitorear progreso
      const pollStatus = async () => {
        try {
          const statusResponse = await apiClient.request(`/api/candidates/process-status/${uploadData.job_id}`);
          
          if (statusResponse.success) {
            const jobData = statusResponse.job_data;
            const progressPercent = (jobData.processed_files / jobData.total_files) * 100;
            setProgress(progressPercent);

            if (jobData.status === 'completed') {
              setProcessingStatus('completed');
              
              // Obtener resultados detallados
              const resultsResponse = await apiClient.request(`/api/candidates/batch-results/${uploadData.job_id}`);
              if (resultsResponse.success) {
                setResults(resultsResponse);
                onSuccess(resultsResponse);
                toast.success(`Procesamiento completado: ${resultsResponse.summary.successful} candidatos procesados`);
                
                // Limpiar archivos procesados para permitir nueva carga
                setFiles([]);
              }
              return;
            } else if (jobData.status === 'failed') {
              setProcessingStatus('error');
              toast.error('Error en el procesamiento');
              return;
            }

            // Continuar monitoreando
            setTimeout(pollStatus, 2000);
          }
        } catch (error) {
          console.error('Error polling status:', error);
          setProcessingStatus('error');
          toast.error('Error monitoreando el progreso');
        }
      };

      // Iniciar monitoreo
      setTimeout(pollStatus, 1000);

    } catch (error) {
      console.error('Error processing files:', error);
      setProcessingStatus('error');
      toast.error('Error procesando archivos');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (file: File) => {
    if (file.type === 'application/pdf') return '📄';
    if (file.type.includes('word')) return '📝';
    if (file.type.startsWith('image/')) return '🖼️';
    return '📎';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        size={isMobile ? "full" : isTablet ? "xl" : "xl"}
        fullscreen={isMobile}
        className="overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Subir CVs
          </DialogTitle>
          <DialogDescription>
            Carga individual o masiva de CVs con procesamiento automático por IA
          </DialogDescription>
        </DialogHeader>

        <Tabs value={uploadMode} onValueChange={(value) => setUploadMode(value as 'single' | 'mass')} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="single">Carga Individual</TabsTrigger>
            <TabsTrigger value="mass">Carga Masiva</TabsTrigger>
          </TabsList>

          <TabsContent value="single" className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Selecciona un CV para procesar individualmente
              </p>
            </div>
          </TabsContent>

          <TabsContent value="mass" className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Selecciona múltiples CVs para procesamiento masivo (hasta 100 archivos)
              </p>
            </div>
          </TabsContent>

          {/* Área de carga */}
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple={uploadMode === 'mass'}
              accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.gif,.bmp"
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
              id="cv-upload"
            />
            <label htmlFor="cv-upload" className="cursor-pointer">
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium">
                {uploadMode === 'single' ? 'Selecciona un CV' : 'Selecciona múltiples CVs'}
              </p>
              <p className="text-sm text-gray-500">
                Formatos soportados: PDF, DOCX, DOC, JPG, PNG, GIF, BMP
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Máximo 10MB por archivo
              </p>
            </label>
          </div>

          {/* Lista de archivos */}
          {files.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Archivos seleccionados ({files.length})</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFiles([])}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Limpiar todo
                </Button>
              </div>
              
              <div className="grid gap-2 max-h-40 overflow-y-auto">
                {files.map((fileWithPreview) => (
                  <div key={fileWithPreview.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{getFileIcon(fileWithPreview.file)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{fileWithPreview.file.name}</p>
                        <p className="text-xs text-gray-500">{formatFileSize(fileWithPreview.file.size)}</p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFile(fileWithPreview.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Detección de duplicados */}
          {showDuplicates && duplicates.length > 0 && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Se detectaron {duplicates.length} candidatos duplicados. 
                ¿Deseas actualizar los existentes o saltarlos?
              </AlertDescription>
            </Alert>
          )}

          {/* Información sobre datos faltantes */}
          {files.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-medium text-sm text-gray-600">
                ℹ️ Información sobre datos faltantes
              </h3>
              <div className="text-xs text-gray-500 space-y-1">
                <p>• Es normal que algunos CVs no tengan email, teléfono o información completa</p>
                <p>• El sistema intentará completar datos faltantes usando el texto del CV</p>
                <p>• Los duplicados se detectan por email, teléfono o nombre similar</p>
                <p>• Si no hay email, se usará teléfono o nombre para identificar duplicados</p>
              </div>
            </div>
          )}

          {/* Progreso de procesamiento */}
          {processingStatus === 'processing' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Procesando CVs con IA...</span>
              </div>
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-gray-600 text-center">
                {Math.round(progress)}% completado
              </p>
            </div>
          )}

          {/* Resultados */}
          {processingStatus === 'completed' && results && (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <h3 className="font-medium text-green-800">Procesamiento completado</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="text-center">
                    <p className="font-medium text-green-700">{results.summary.successful}</p>
                    <p className="text-green-600">Procesados</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-blue-700">{results.summary.successful - results.summary.duplicates}</p>
                    <p className="text-blue-600">Nuevos</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-orange-700">{results.summary.duplicates}</p>
                    <p className="text-orange-600">Actualizados</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-red-700">{results.summary.errors}</p>
                    <p className="text-red-600">Errores</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Botones de acción */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              {processingStatus === 'completed' ? 'Cerrar' : 'Cancelar'}
            </Button>
            {processingStatus !== 'completed' && (
              <Button 
                onClick={processFiles}
                disabled={files.length === 0 || processingStatus === 'processing'}
              >
                {processingStatus === 'processing' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Procesar CVs
                  </>
                )}
              </Button>
            )}
            {processingStatus === 'completed' && (
              <Button 
                onClick={processFiles}
                variant="secondary"
                disabled={files.length === 0}
              >
                <Upload className="w-4 h-4 mr-2" />
                Procesar Más CVs
              </Button>
            )}
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
