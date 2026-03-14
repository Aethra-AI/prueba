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
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Upload,
  FileText,
  CheckCircle,
  XCircle,
  Download,
  Eye,
  Trash2,
  AlertCircle,
  Cloud,
  Bot,
  Clock,
  FileCheck,
  Zap
} from "lucide-react";
import { getApiUrl } from "@/config/api";

interface OCIUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (results: OCIUploadResults) => void;
}

interface OCIUploadResults {
  success: boolean;
  cv_identifier?: string;
  file_info?: {
    original_name: string;
    size: number;
    mime_type: string;
  };
  access_info?: {
    file_url: string;
    expiration_date: string;
  };
  processed_data?: any;
  error?: string;
}

interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  status: 'pending' | 'uploading' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
  result?: OCIUploadResults;
}

export function OCIUploadModal({ isOpen, onClose, onSuccess }: OCIUploadModalProps) {
  const { isMobile, isTablet } = useResponsive();
  const [uploadMode, setUploadMode] = useState<'single' | 'mass'>('single');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [processingStatus, setProcessingStatus] = useState<'idle' | 'processing' | 'completed' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [autoProcess, setAutoProcess] = useState(true); // Siempre true - Gemini es obligatorio
  const [showPreview, setShowPreview] = useState(false);
  const [maxFiles, setMaxFiles] = useState(100); // Límite de archivos
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Limpiar estado al cerrar modal
  useEffect(() => {
    if (!isOpen) {
      setFiles([]);
      setProcessingStatus('idle');
      setProgress(0);
      setAutoProcess(true);
      setShowPreview(false);
    }
  }, [isOpen]);

  const handleFileSelect = useCallback((selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    // Validar límite de archivos
    const currentFileCount = files.length;
    const newFileCount = selectedFiles.length;
    
    if (currentFileCount + newFileCount > maxFiles) {
      alert(`Máximo ${maxFiles} archivos permitidos. Actualmente tienes ${currentFileCount} y estás intentando agregar ${newFileCount}.`);
      return;
    }

    // Validar tipos de archivo
    const allowedTypes = ['.pdf', '.docx', '.doc'];
    const invalidFiles = [];
    
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const fileExt = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      
      if (!allowedTypes.includes(fileExt)) {
        invalidFiles.push(file.name);
      }
      
      // Validar tamaño (50MB por archivo)
      if (file.size > 50 * 1024 * 1024) {
        invalidFiles.push(`${file.name} (excede 50MB)`);
      }
    }
    
    if (invalidFiles.length > 0) {
      alert(`Archivos inválidos:\n${invalidFiles.join('\n')}\n\nSolo se permiten archivos PDF, DOCX, DOC de máximo 50MB cada uno.`);
      return;
    }

    const newFiles: UploadedFile[] = Array.from(selectedFiles).map(file => ({
      id: `${Date.now()}-${Math.random()}`,
      file,
      status: 'pending',
      progress: 0
    }));

    setFiles(prev => [...prev, ...newFiles]);
  }, [files.length, maxFiles]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const uploadToOCI = async (file: UploadedFile): Promise<OCIUploadResults> => {
    const formData = new FormData();
    formData.append('file', file.file);
    formData.append('force_process', autoProcess.toString());

    try {
      const apiUrl = getApiUrl();
      const response = await fetch(`${apiUrl}/api/cv/upload-to-oci`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('auth_token')}`
        },
        body: formData,
        // Aumentar timeout para procesamiento con Gemini AI
        signal: AbortSignal.timeout(300000) // 5 minutos
      });

      const result = await response.json();
      
      if (result.success) {
        return {
          success: true,
          cv_identifier: result.cv_identifier,
          file_info: result.file_info,
          access_info: result.access_info,
          processed_data: result.processed_data
        };
      } else {
        throw new Error(result.error || 'Error desconocido');
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido'
      };
    }
  };

  const processFiles = async () => {
    if (files.length === 0) return;

    setProcessingStatus('processing');
    setProgress(0);

    try {
      // Si hay muchos archivos, usar carga masiva
      if (files.length > 1) {
        await processBulkUpload();
      } else {
        // Si es un solo archivo, usar proceso individual
        await processSingleUpload();
      }
    } catch (error) {
      setProcessingStatus('error');
      console.error('Error procesando archivos:', error);
    }
  };

  const processBulkUpload = async () => {
    const formData = new FormData();
    
    // Agregar todos los archivos
    files.forEach(fileData => {
      formData.append('files', fileData.file);
    });

    // Actualizar estado de todos los archivos a "uploading"
    setFiles(prev => prev.map(f => ({ ...f, status: 'uploading', progress: 0 })));

    try {
      const apiUrl = getApiUrl();
      // Usar el endpoint unificado que es compatible con el frontend
      const response = await fetch(`${apiUrl}/api/candidates/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('auth_token')}`
        },
        body: formData
      });

      const result = await response.json();
      
      if (result.success) {
        // El endpoint /api/candidates/upload procesa en background
        // Marcar todos los archivos como "processing" (se procesarán en segundo plano)
        setFiles(prev => prev.map(f => ({
          ...f,
          status: 'processing',
          progress: 50
        })));

        // Simular completado después de un tiempo (ya que el backend procesa en background)
        setTimeout(() => {
          setFiles(prev => prev.map(f => ({
            ...f,
            status: 'completed',
            progress: 100,
            result: {
              success: true,
              cv_identifier: 'processing',
              processed_data: { message: 'Procesando en segundo plano' }
            }
          })));
          
          setProgress(100);
          setProcessingStatus('completed');

          onSuccess({
            success: true,
            cv_identifier: 'batch-processing',
            processed_data: { 
              message: result.message || `${result.total_files} archivos procesándose en segundo plano`,
              total_files: result.total_files
            }
          });
        }, 2000);
      } else {
        throw new Error(result.error || 'Error en carga masiva');
      }
    } catch (error) {
      // Marcar todos los archivos como error
      setFiles(prev => prev.map(f => ({
        ...f,
        status: 'error',
        error: error instanceof Error ? error.message : 'Error desconocido'
      })));
      setProcessingStatus('error');
    }
  };

  const processSingleUpload = async () => {
    const file = files[0];
    
    // Actualizar estado del archivo
    setFiles(prev => prev.map(f => 
      f.id === file.id 
        ? { ...f, status: 'uploading', progress: 0 }
        : f
    ));

    try {
      const result = await uploadToOCI(file);
      
      // Actualizar estado final del archivo
      setFiles(prev => prev.map(f => 
        f.id === file.id 
          ? { 
              ...f, 
              status: result.success ? 'completed' : 'error',
              result,
              error: result.error
            }
          : f
      ));

      setProcessingStatus('completed');
      setProgress(100);

      // Notificar éxito
      if (result.success) {
        onSuccess(result);
      }
    } catch (error) {
      setFiles(prev => prev.map(f => 
        f.id === file.id 
          ? { ...f, status: 'error', error: 'Error desconocido' }
          : f
      ));
      setProcessingStatus('error');
    }
  };

  const removeFile = (fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf':
        return <FileText className="w-5 h-5 text-red-500" />;
      case 'docx':
      case 'doc':
        return <FileText className="w-5 h-5 text-blue-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusIcon = (status: UploadedFile['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-gray-400" />;
      case 'uploading':
        return <Upload className="w-4 h-4 text-blue-500 animate-pulse" />;
      case 'processing':
        return <Bot className="w-4 h-4 text-purple-500 animate-pulse" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: UploadedFile['status']) => {
    const variants = {
      pending: { variant: 'secondary' as const, label: 'Pendiente' },
      uploading: { variant: 'default' as const, label: 'Subiendo' },
      processing: { variant: 'default' as const, label: 'Procesando' },
      completed: { variant: 'default' as const, label: 'Completado' },
      error: { variant: 'destructive' as const, label: 'Error' }
    };

    const config = variants[status];
    return <Badge variant={config.variant}>{config.label}</Badge>;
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
            <Cloud className="w-5 h-5" />
            Subir CVs a Oracle Cloud
          </DialogTitle>
          <DialogDescription>
            Carga CVs individuales o masivos con procesamiento automático por IA y almacenamiento seguro en OCI
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Opciones de configuración */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Zap className="w-5 h-5" />
                Configuración de Procesamiento
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="auto-process"
                  checked={autoProcess}
                  disabled={true} // Siempre habilitado - Gemini es obligatorio
                />
                <Label htmlFor="auto-process" className="text-sm font-medium">
                  Procesamiento automático con Gemini AI (OBLIGATORIO)
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="show-preview"
                  checked={showPreview}
                  onCheckedChange={(checked) => setShowPreview(checked === true)}
                />
                <Label htmlFor="show-preview" className="text-sm">
                  Mostrar vista previa de datos extraídos
                </Label>
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Procesamiento Obligatorio:</strong> Todos los CVs se procesan automáticamente con Gemini AI 
                  para extraer información completa y crear perfiles de candidatos. Los archivos se almacenan 
                  de forma segura en Oracle Cloud Infrastructure (OCI) con acceso mediante URLs firmadas (PAR) 
                  válidas por 10 años.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* Área de subida */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Seleccionar Archivos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors ${
                  isMobile ? 'p-4' : 'p-8'
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.doc"
                  onChange={(e) => handleFileSelect(e.target.files)}
                  className="hidden"
                />
                
                <Cloud className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                
                <p className="text-lg font-medium mb-2">
                  Arrastra archivos aquí o haz clic para seleccionar
                </p>
                
                <p className="text-sm text-gray-500 mb-4">
                  Formatos soportados: PDF, DOCX, DOC (máx. 50MB por archivo, hasta {maxFiles} archivos)
                </p>
                
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="mb-2"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Seleccionar Archivos
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Lista de archivos */}
          {files.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <FileCheck className="w-5 h-5" />
                    Archivos Seleccionados ({files.length})
                  </span>
                  
                  {processingStatus === 'idle' && (
                    <Button onClick={processFiles} disabled={files.length === 0}>
                      <Cloud className="w-4 h-4 mr-2" />
                      Subir a OCI
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {files.map((file) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="flex items-center gap-3 p-3 border rounded-lg"
                  >
                    {getFileIcon(file.file.name)}
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {file.file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(file.file.size)}
                      </p>
                      
                      {file.status === 'uploading' && (
                        <Progress value={file.progress} className="mt-2 h-1" />
                      )}
                      
                      {file.error && (
                        <p className="text-xs text-red-500 mt-1">{file.error}</p>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {getStatusIcon(file.status)}
                      {getStatusBadge(file.status)}
                      
                      {file.status === 'completed' && file.result?.access_info && (
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" asChild>
                            <a href={file.result.access_info.file_url} target="_blank" rel="noopener noreferrer">
                              <Eye className="w-3 h-3" />
                            </a>
                          </Button>
                          <Button size="sm" variant="outline" asChild>
                            <a href={file.result.access_info.file_url} download>
                              <Download className="w-3 h-3" />
                            </a>
                          </Button>
                        </div>
                      )}
                      
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeFile(file.id)}
                        disabled={file.status === 'uploading'}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Progreso general */}
          {processingStatus === 'processing' && (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Procesando archivos...</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Vista previa de datos procesados */}
          {showPreview && files.some(f => f.result?.processed_data) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="w-5 h-5" />
                  Datos Extraídos por IA
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {files
                    .filter(f => f.result?.processed_data)
                    .map((file) => (
                      <div key={file.id} className="border rounded-lg p-4">
                        <h4 className="font-medium mb-2">{file.file.name}</h4>
                        <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto max-h-40">
                          {JSON.stringify(file.result?.processed_data, null, 2)}
                        </pre>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
