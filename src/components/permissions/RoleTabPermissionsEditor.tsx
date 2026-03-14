import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useRoleTabPermissions, useUpdateRoleTabPermissions } from '@/hooks/useApiQueries';

export function RoleTabPermissionsEditor({ roleId }: { roleId: string }) {
  const { data, isLoading, error } = useRoleTabPermissions(roleId);
  const updateMutation = useUpdateRoleTabPermissions();
  const [jsonText, setJsonText] = useState('');
  const [valid, setValid] = useState(true);

  useEffect(() => {
    if (data?.permisos) {
      setJsonText(JSON.stringify(data.permisos, null, 2));
    }
  }, [data]);

  const handleValidate = () => {
    try {
      JSON.parse(jsonText);
      setValid(true);
    } catch {
      setValid(false);
    }
  };

  const handleSave = async () => {
    try {
      const parsed = JSON.parse(jsonText);
      await updateMutation.mutateAsync({ roleId, permisos: parsed });
    } catch (e) {
      setValid(false);
    }
  };

  if (isLoading) return <Card><CardContent className="p-4">Cargando permisos...</CardContent></Card>;
  if (error) return <Card><CardContent className="p-4 text-destructive">Error al cargar permisos</CardContent></Card>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Permisos por pestaña (Rol #{roleId})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          className={!valid ? 'border-destructive' : ''}
          rows={18}
        />
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleValidate}>Validar JSON</Button>
          <Button onClick={handleSave} disabled={!valid || updateMutation.isPending}>
            {updateMutation.isPending ? 'Guardando...' : 'Guardar'}
          </Button>
        </div>
        {!valid && (
          <div className="text-xs text-destructive">JSON inválido. Corrige la sintaxis.</div>
        )}
      </CardContent>
    </Card>
  );
}


