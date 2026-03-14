import { useState } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { HiredDetailsModal } from "@/components/modals/HiredDetailsModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { safeFormatDate } from "@/lib/date";
import {
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  UserCheck,
  Building,
  DollarSign,
  Calendar,
  Phone,
  Mail,
  AlertCircle,
  Edit,
  Trash2,
  Eye,
  CreditCard,
} from "lucide-react";
import { useHired, useDeleteHired } from "@/hooks/useApiQueries";
import { toast } from "@/hooks/use-toast";
import { getApiUrl } from "@/config/environment";
import { usePermissions } from "@/hooks/usePermissions"; // 🔐 MÓDULO F6
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate"; // 🔐 MÓDULO F6
import { useAuth } from "@/contexts/AuthContext"; // 🔐 Fase 4 tabs

export default function Hired() {
  const { canCreate, canEdit, canDelete } = usePermissions(); // 🔐 MÓDULO F6
  const { canTab } = useAuth(); // 🔐 Fase 4
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedHired, setSelectedHired] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);

  // Hooks para datos
  const { data: hiredData, isLoading, error, refetch } = useHired();
  const hired = Array.isArray(hiredData) ? hiredData : (hiredData?.data || []);
  const deleteHiredMutation = useDeleteHired();

  const handleDeleteHired = async (id: number) => {
    if (!confirm("¿Estás seguro de que deseas eliminar esta contratación? Esta acción revertirá el estado de la postulación.")) {
      return;
    }

    try {
      await deleteHiredMutation.mutateAsync(id.toString());
    } catch (error) {
      console.error("Error deleting hired:", error);
    }
  };

  const handlePayment = async () => {
    if (!paymentAmount || !selectedHired) {
      toast({
        title: "Campo requerido",
        description: "Por favor ingresa el monto del pago",
        variant: "destructive",
      });
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (amount <= 0) {
      toast({
        title: "Monto inválido",
        description: "El monto debe ser mayor a 0",
        variant: "destructive",
      });
      return;
    }

    setIsSubmittingPayment(true);

    try {
      const token = sessionStorage.getItem("auth_token");
      const apiUrl = getApiUrl();
      
      const response = await fetch(`${apiUrl}/api/hired/${selectedHired.id_contratado}/payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          monto: amount
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast({
          title: "Pago registrado",
          description: `Se registró el pago de $${(amount || 0).toLocaleString()}`,
        });
        
        // Refrescar datos
        refetch();
        
        setPaymentAmount("");
        setIsPaymentModalOpen(false);
        setSelectedHired(null);
      } else {
        toast({
          title: "Error",
          description: result.error || "No se pudo registrar el pago",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error registering payment:", error);
      toast({
        title: "Error",
        description: "No se pudo registrar el pago",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const filteredHired = hired.filter((item: any) => {
    const matchesSearch = 
      item.nombre_completo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.cargo_solicitado.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.empresa.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "pending" && (item.tarifa_servicio - item.monto_pagado) > 0) ||
      (statusFilter === "paid" && (item.tarifa_servicio - item.monto_pagado) <= 0);
    
    return matchesSearch && matchesStatus;
  });

  if (error) {
    return (
      <Layout>
        <div className="container mx-auto p-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Error al cargar los contratados. Por favor, intenta de nuevo.
            </AlertDescription>
          </Alert>
        </div>
      </Layout>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <Layout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="p-6 space-y-6"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Contratados</h1>
            <p className="text-muted-foreground">
              Gestiona candidatos contratados y pagos
            </p>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid gap-4 md:grid-cols-4">
          <Card className="bg-gradient-card border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-success text-success-foreground flex items-center justify-center">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Contratados</p>
                  <p className="text-2xl font-bold">{hired.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-card border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-warning text-warning-foreground flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pendientes de Pago</p>
                  <p className="text-2xl font-bold">
                    {hired.filter((item: any) => (item.tarifa_servicio - item.monto_pagado) > 0).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-card border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Cobrado</p>
                  <p className="text-2xl font-bold">
                    ${(hired.reduce((sum: number, item: any) => sum + (item.monto_pagado || 0), 0) || 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-card border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-destructive text-destructive-foreground flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Por Cobrar</p>
                  <p className="text-2xl font-bold">
                    ${(hired.reduce((sum: number, item: any) => sum + Math.max(0, (item.tarifa_servicio || 0) - (item.monto_pagado || 0)), 0) || 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div variants={itemVariants} className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar contratados..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-secondary border-0 focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="pending">Pendiente de Pago</SelectItem>
              <SelectItem value="paid">Pagado</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {/* Hired Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            // Skeleton loading
            [...Array(6)].map((_, index) => (
              <Card key={index} className="bg-gradient-card border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-12 h-12 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <Skeleton className="w-8 h-8 rounded" />
                  </div>
                  <div className="space-y-3">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-3/4" />
                    <div className="flex gap-2">
                      <Skeleton className="h-5 w-16 rounded-full" />
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : filteredHired.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <div className="text-muted-foreground">
                <UserCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No se encontraron contratados</h3>
                <p>Intenta ajustar los filtros de búsqueda.</p>
              </div>
            </div>
          ) : (
            filteredHired.map((item: any, index: number) => {
              const pendingAmount = (item.tarifa_servicio || 0) - (item.monto_pagado || 0);
              const isPaid = pendingAmount <= 0;
              
              return (
                <motion.div
                  key={item.id_contratado}
                  variants={itemVariants}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className="group h-full"
                >
                  <Card 
                    className="bg-gradient-card border-border/50 hover:shadow-lg transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer"
                    onClick={() => {
                      setSelectedHired(item);
                      setIsDetailsModalOpen(true);
                    }}
                  >
                    <CardContent className="p-6 flex flex-col flex-1">
                      <div className="flex items-start justify-between mb-4 gap-2">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-12 h-12 rounded-full bg-success text-success-foreground flex items-center justify-center flex-shrink-0">
                            <UserCheck className="w-6 h-6" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                              {item.nombre_completo}
                            </h3>
                            <p className="text-sm text-muted-foreground truncate">ID: {item.id_afiliado} • {item.cargo_solicitado}</p>
                          </div>
                        </div>

                        <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedHired(item);
                                  setIsDetailsModalOpen(true);
                                }}
                              >
                              <Eye className="w-4 h-4 mr-2" />
                              Ver Detalles
                            </DropdownMenuItem>
                            {canTab('hired','write') && (
                              <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                  setSelectedHired(item);
                                  setIsPaymentModalOpen(true);
                                }}
                              >
                                <CreditCard className="w-4 h-4 mr-2" />
                                Registrar Pago
                              </DropdownMenuItem>
                            )}
                            {canTab('hired','write') && (
                              <DropdownMenuItem 
                                className="text-destructive focus:text-destructive"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteHired(item.id_contratado);
                                  }}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Eliminar Contratación
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="secondary" className={isPaid ? "bg-success text-success-foreground" : "bg-warning text-warning-foreground"}>
                          {isPaid ? "Pagado" : "Pendiente"}
                        </Badge>
                        <Badge variant="outline" className="truncate">
                          {item.empresa}
                        </Badge>
                      </div>

                      <div className="space-y-2 text-sm text-muted-foreground mb-4 flex-1">
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">{item.empresa}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">Tarifa: ${((item.tarifa_servicio || 0)).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">Pagado: ${((item.monto_pagado || 0)).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">Contratado: {safeFormatDate(item.fecha_contratacion)}</span>
                        </div>
                      </div>

                      {pendingAmount > 0 && (
                        <div className="bg-warning/10 border border-warning/20 rounded-lg p-3 mb-4">
                          <p className="text-sm text-warning-foreground font-medium">
                            Pendiente: ${(pendingAmount || 0).toLocaleString()}
                          </p>
                        </div>
                      )}

                      <div className="flex gap-2 mt-auto">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedHired(item);
                            setIsDetailsModalOpen(true);
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Ver Detalles
                        </Button>
                        {canTab('hired','write') && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedHired(item);
                            setIsPaymentModalOpen(true);
                          }}
                          disabled={isPaid}
                        >
                          <CreditCard className="w-4 h-4" />
                        </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Details Modal */}
        {selectedHired && (
          <HiredDetailsModal
            isOpen={isDetailsModalOpen}
            onClose={() => {
              setIsDetailsModalOpen(false);
              setSelectedHired(null);
            }}
            hiredData={selectedHired}
          />
        )}

        {/* Payment Modal */}
        <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Registrar Pago</DialogTitle>
            </DialogHeader>
            {selectedHired && (
              <div className="space-y-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="font-medium">{selectedHired.nombre_completo}</p>
                  <p className="text-sm text-muted-foreground">{selectedHired.cargo_solicitado} - {selectedHired.empresa}</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Tarifa Total: ${((selectedHired.tarifa_servicio || 0)).toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Ya Pagado: ${((selectedHired.monto_pagado || 0)).toLocaleString()}
                  </p>
                  <p className="text-sm font-medium text-warning-foreground">
                    Pendiente: ${(((selectedHired.tarifa_servicio || 0) - (selectedHired.monto_pagado || 0)) || 0).toLocaleString()}
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="amount">Monto del Pago</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="Ingresa el monto"
                    max={((selectedHired.tarifa_servicio || 0) - (selectedHired.monto_pagado || 0))}
                  />
                </div>
                
                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsPaymentModalOpen(false)}
                    disabled={isSubmittingPayment}
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handlePayment}
                    className="flex-1"
                    disabled={!paymentAmount || parseFloat(paymentAmount) <= 0 || isSubmittingPayment}
                  >
                    {isSubmittingPayment ? "Registrando..." : "Registrar Pago"}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </motion.div>
    </Layout>
  );
}

