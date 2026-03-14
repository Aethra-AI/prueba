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
  FileSpreadsheet,
  FileCheck,
  FileX,
  RefreshCw,
  Info,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";
import { getApiUrl } from "@/config/environment";

interface UnifiedCandidateUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (results: any) => void;
}

interface FileWithPreview {
  file: File;
  id: string;
  preview?: string;
  status: 'pending' | 'processing' | 'success' | 'error';
  error?: string;
}

interface ExcelUploadStats {
  total_rows: number;
  processed: number;
  created: number;
  updated: number;
  errors: number;
  skipped: number;
}

interface DuplicateCandidate {
  id_afiliado: number;
  nombre_completo: string;
  email: string;
  identidad?: string;
  fecha_registro: string;
  action: 'update' | 'skip';
}

export function UnifiedCandidateUploadModal({ isOpen, onClose, onSuccess }: UnifiedCandidateUploadModalProps) {
  const { isMobile, isTablet } = useResponsive();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);
  
  // Estados para CV Upload (OCI)
  const [uploadMode, setUploadMode] = useState<'single' | 'mass'>('single');
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [processingStatus, setProcessingStatus] = useState<'idle' | 'processing' | 'completed' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [jobId, setJobId] = useState<string | null>(null);
  const [results, setResults] = useState<any>(null);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const [duplicates, setDuplicates] = useState<DuplicateCandidate[]>([]);
  
  // Estados para Excel Upload
  const [excelFiles, setExcelFiles] = useState<File[]>([]);
  const [excelProcessingStatus, setExcelProcessingStatus] = useState<'idle' | 'validating' | 'processing' | 'completed' | 'error'>('idle');
  const [excelStats, setExcelStats] = useState<ExcelUploadStats | null>(null);
  const [excelResults, setExcelResults] = useState<any[]>([]);
  const [excelErrors, setExcelErrors] = useState<any[]>([]);
  const [validationResults, setValidationResults] = useState<any>(null);
  const [showValidationResults, setShowValidationResults] = useState(false);

  // Resetear estados cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      setFiles([]);
      setExcelFiles([]);
      setProcessingStatus('idle');
      setExcelProcessingStatus('idle');
      setProgress(0);
      setResults(null);
      setExcelStats(null);
      setExcelResults([]);
      setExcelErrors([]);
      setValidationResults(null);
      setShowValidationResults(false);
      setShowDuplicates(false);
      setDuplicates([]);
    }
  }, [isOpen]);

  // Funciones para CV Upload (OCI)
  const handleFileSelect = useCallback((selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    const newFiles: FileWithPreview[] = [];
    Array.from(selectedFiles).forEach((file) => {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`El archivo ${file.name} es demasiado grande (máximo 10MB)`);
        return;
      }

      const fileWithPreview: FileWithPreview = {
        file,
        id: Math.random().toString(36).substr(2, 9),
        status: 'pending'
      };

      newFiles.push(fileWithPreview);
    });

    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const processFiles = async () => {
    if (files.length === 0) return;

    setProcessingStatus('processing');
    setProgress(0);

    try {
      const formData = new FormData();
      files.forEach((fileWithPreview) => {
        formData.append('files', fileWithPreview.file);
      });

      const token = sessionStorage.getItem('auth_token') || localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('access_token');
      
      if (!token) {
        throw new Error('No hay token de autenticación. Por favor, inicia sesión nuevamente.');
      }

      const uploadResponse = await fetch(`${getApiUrl()}/api/cv/upload-multiple-to-oci`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        },
        body: formData
      });

      if (!uploadResponse.ok) {
        let errorMessage = 'Error subiendo archivos';
        try {
          const errorData = await uploadResponse.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          console.error('Error parsing error response:', e);
        }
        throw new Error(errorMessage);
      }

      const uploadData = await uploadResponse.json();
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
              
              const resultsResponse = await apiClient.request(`/api/candidates/batch-results/${uploadData.job_id}`);
              if (resultsResponse.success) {
                setResults(resultsResponse);
                onSuccess(resultsResponse);
                toast.success(`Procesamiento completado: ${resultsResponse.summary.successful} candidatos procesados`);
                setFiles([]);
              }
              return;
            } else if (jobData.status === 'failed') {
              setProcessingStatus('error');
              toast.error('Error en el procesamiento');
              return;
            }

            setTimeout(pollStatus, 2000);
          }
        } catch (error) {
          console.error('Error polling status:', error);
          setProcessingStatus('error');
          toast.error('Error monitoreando el progreso');
        }
      };

      setTimeout(pollStatus, 1000);

    } catch (error) {
      console.error('Error processing files:', error);
      setProcessingStatus('error');
      toast.error('Error procesando archivos');
    }
  };

  // Funciones para Excel Upload
  const handleExcelFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      setExcelFiles(Array.from(selectedFiles));
    }
  };

  const downloadTemplate = async () => {
    try {
      const token = sessionStorage.getItem('auth_token') || localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('access_token');
      
      if (!token) {
        toast.error('No hay token de autenticación');
        return;
      }

      const response = await fetch(`${getApiUrl()}/api/candidates/excel/template`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error descargando plantilla');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'plantilla_candidatos.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('Plantilla descargada exitosamente');
    } catch (error) {
      console.error('Error downloading template:', error);
      toast.error('Error descargando plantilla');
    }
  };

  const validateExcelFile = async () => {
    if (excelFiles.length === 0) {
      toast.error('Selecciona un archivo Excel para validar');
      return;
    }

    setExcelProcessingStatus('validating');

    try {
      const formData = new FormData();
      formData.append('file', excelFiles[0]);

      const token = sessionStorage.getItem('auth_token') || localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('access_token');
      
      if (!token) {
        throw new Error('No hay token de autenticación');
      }

      const response = await fetch(`${getApiUrl()}/api/candidates/excel/validate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setValidationResults(data.validation_results);
        setShowValidationResults(true);
        toast.success('Validación completada');
      } else {
        toast.error(data.error || 'Error validando archivo');
      }
    } catch (error) {
      console.error('Error validating file:', error);
      toast.error('Error validando archivo');
    } finally {
      setExcelProcessingStatus('idle');
    }
  };

  const processExcelFile = async () => {
    if (excelFiles.length === 0) {
      toast.error('Selecciona un archivo Excel para procesar');
      return;
    }

    setExcelProcessingStatus('processing');

    try {
      const formData = new FormData();
      formData.append('file', excelFiles[0]);

      const token = sessionStorage.getItem('auth_token') || localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('access_token');
      
      if (!token) {
        throw new Error('No hay token de autenticación');
      }

      const response = await fetch(`${getApiUrl()}/api/candidates/excel/import`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setExcelStats(data.stats);
        setExcelResults(data.results || []);
        setExcelErrors(data.errors || []);
        setExcelProcessingStatus('completed');
        onSuccess(data);
        toast.success(`Importación completada: ${data.stats.created} nuevos, ${data.stats.updated} actualizados`);
        setExcelFiles([]);
      } else {
        toast.error(data.error || 'Error procesando archivo');
        setExcelProcessingStatus('error');
      }
    } catch (error) {
      console.error('Error processing Excel file:', error);
      toast.error('Error procesando archivo Excel');
      setExcelProcessingStatus('error');
    }
  };

  const exportCandidates = async () => {
    try {
      const token = sessionStorage.getItem('auth_token') || localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('access_token');
      
      if (!token) {
        toast.error('No hay token de autenticación');
        return;
      }

      const response = await fetch(`${getApiUrl()}/api/candidates/excel/export`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error exportando candidatos');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `candidatos_export_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('Candidatos exportados exitosamente');
    } catch (error) {
      console.error('Error exporting candidates:', error);
      toast.error('Error exportando candidatos');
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
        className="overflow-y-auto max-h-[90vh]"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Gestión de Candidatos
          </DialogTitle>
          <DialogDescription>
            Sube candidatos mediante CVs con IA o importa masivamente desde Excel
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="cv-upload" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cv-upload" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              CV con IA
            </TabsTrigger>
            <TabsTrigger value="excel-upload" className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              Excel
            </TabsTrigger>
            <TabsTrigger value="export" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Exportar
            </TabsTrigger>
          </TabsList>

          {/* Pestaña CV Upload (OCI) */}
          <TabsContent value="cv-upload" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Subir CVs con Procesamiento IA</h3>
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  <Info className="w-3 h-3 mr-1" />
                  Los CVs se procesan automáticamente con IA
                </Badge>
              </div>

              <Tabs value={uploadMode} onValueChange={(value) => setUploadMode(value as 'single' | 'mass')} className="space-y-4">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="single">Carga Individual</TabsTrigger>
                  <TabsTrigger value="mass">Carga Masiva</TabsTrigger>
                </TabsList>

                <TabsContent value="single" className="space-y-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-4">
                      Selecciona un CV para procesar individualmente con IA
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

                {/* Botones de acción CV */}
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
            </div>
          </TabsContent>

          {/* Pestaña Excel Upload */}
          <TabsContent value="excel-upload" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Importación Masiva desde Excel</h3>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={downloadTemplate}>
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Plantilla
                  </Button>
                </div>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Sube un archivo Excel con candidatos. El sistema detectará automáticamente duplicados y los actualizará en lugar de crear registros nuevos.
                </AlertDescription>
              </Alert>

              {/* Área de carga Excel */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                <input
                  ref={excelInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleExcelFileSelect}
                  className="hidden"
                  id="excel-upload"
                />
                <label htmlFor="excel-upload" className="cursor-pointer">
                  <FileSpreadsheet className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg font-medium">Selecciona archivo Excel</p>
                  <p className="text-sm text-gray-500">
                    Formatos soportados: .xlsx, .xls
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Máximo 50MB
                  </p>
                </label>
              </div>

              {/* Archivo seleccionado */}
              {excelFiles.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-medium">Archivo seleccionado</h3>
                  {excelFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileSpreadsheet className="w-8 h-8 text-green-600" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{file.name}</p>
                          <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setExcelFiles([])}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Resultados de validación */}
              {showValidationResults && validationResults && (
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileCheck className="w-5 h-5" />
                        Resultados de Validación
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <p className="font-medium text-blue-700">{validationResults.total_rows}</p>
                          <p className="text-blue-600">Total Filas</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-green-700">{validationResults.valid_rows}</p>
                          <p className="text-green-600">Válidas</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-red-700">{validationResults.invalid_rows}</p>
                          <p className="text-red-600">Con Errores</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-orange-700">{validationResults.warnings.length}</p>
                          <p className="text-orange-600">Advertencias</p>
                        </div>
                      </div>
                      
                      {validationResults.errors.length > 0 && (
                        <Alert>
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            Se encontraron {validationResults.errors.length} errores que deben corregirse antes de importar.
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Resultados de procesamiento */}
              {excelProcessingStatus === 'completed' && excelStats && (
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        Importación Completada
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <p className="font-medium text-blue-700">{excelStats.total_rows}</p>
                          <p className="text-blue-600">Total Filas</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-green-700">{excelStats.created}</p>
                          <p className="text-green-600">Creados</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-orange-700">{excelStats.updated}</p>
                          <p className="text-orange-600">Actualizados</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-red-700">{excelStats.errors}</p>
                          <p className="text-red-600">Errores</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Botones de acción Excel */}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={onClose}>
                  {excelProcessingStatus === 'completed' ? 'Cerrar' : 'Cancelar'}
                </Button>
                {excelFiles.length > 0 && (
                  <>
                    <Button 
                      variant="secondary"
                      onClick={validateExcelFile}
                      disabled={excelProcessingStatus === 'validating'}
                    >
                      {excelProcessingStatus === 'validating' ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Validando...
                        </>
                      ) : (
                        <>
                          <FileCheck className="w-4 h-4 mr-2" />
                          Validar
                        </>
                      )}
                    </Button>
                    <Button 
                      onClick={processExcelFile}
                      disabled={excelProcessingStatus === 'processing' || (showValidationResults && validationResults?.errors.length > 0)}
                    >
                      {excelProcessingStatus === 'processing' ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Procesando...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Importar
                        </>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Pestaña Exportar */}
          <TabsContent value="export" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Exportar Candidatos</h3>
                <Badge variant="outline" className="bg-green-50 text-green-700">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Exporta todos los candidatos del tenant
                </Badge>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Exporta todos los candidatos de tu tenant a un archivo Excel con todas las columnas disponibles.
                </AlertDescription>
              </Alert>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Download className="w-5 h-5" />
                    Descargar Base de Datos
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600">
                    El archivo incluirá todos los candidatos con sus datos completos:
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Información personal (nombre, email, teléfono)</li>
                    <li>• Datos profesionales (experiencia, skills, CV URL)</li>
                    <li>• Información de disponibilidad</li>
                    <li>• Fechas de registro y actualización</li>
                    <li>• Comentarios y observaciones</li>
                  </ul>
                  
                  <Button onClick={exportCandidates} className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Exportar Candidatos a Excel
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
