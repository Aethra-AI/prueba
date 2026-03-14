import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useUserCustomPerms, useUpdateUserCustomPerms, useUsers } from '@/hooks/useApiQueries';

export function UserCustomPermissionsEditor() {
  const { data: usersRes } = useUsers();
  const users = usersRes?.data || [];
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const { data, isLoading, error } = useUserCustomPerms(selectedUserId);
  const updateMutation = useUpdateUserCustomPerms();
  const [jsonText, setJsonText] = useState('');
  const [valid, setValid] = useState(true);

  useEffect(() => {
    if (data && typeof data.custom_permissions !== 'undefined') {
      setJsonText(JSON.stringify(data.custom_permissions || {}, null, 2));
    } else {
      setJsonText('');
    }
  }, [data]);

  const handleValidate = () => {
    try {
      if (jsonText.trim() === '') { setValid(true); return; }
      JSON.parse(jsonText);
      setValid(true);
    } catch {
      setValid(false);
    }
  };

  const handleSave = async () => {
    try {
      const parsed = jsonText.trim() === '' ? {} : JSON.parse(jsonText);
      await updateMutation.mutateAsync({ userId: selectedUserId, custom_permissions: parsed });
    } catch (e) {
      setValid(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Overrides por Usuario</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2 items-center">
          <label className="text-sm">Usuario</label>
          <select
            className="border rounded px-2 py-1"
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
          >
            <option value="">Selecciona un usuario</option>
            {users.map((u: any) => (
              <option key={u.id} value={u.id}>{u.nombre || u.email}</option>
            ))}
          </select>
        </div>

        {selectedUserId && (
          <>
            {isLoading ? (
              <div>Cargando permisos del usuario...</div>
            ) : error ? (
              <div className="text-destructive">Error al cargar permisos</div>
            ) : (
              <>
                <Textarea
                  value={jsonText}
                  onChange={(e) => setJsonText(e.target.value)}
                  className={!valid ? 'border-destructive' : ''}
                  rows={14}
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
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}


