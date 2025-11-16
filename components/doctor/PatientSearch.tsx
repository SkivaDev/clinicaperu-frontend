'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Search, User, Mail, Phone, CheckCircle } from 'lucide-react';
import { useUserSearch } from '@/hooks/useUserSearch';
import { User as UserType } from '@/types/auth';
import Image from 'next/image';
import { getCdnUrl } from '@/lib/cdn';

interface PatientSearchProps {
  onSelectPatient: (patient: UserType) => void;
  selectedPatient: UserType | null;
}

export function PatientSearch({ onSelectPatient, selectedPatient }: PatientSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const { users, isSearching } = useUserSearch({ q: searchQuery, role: 'PATIENT', limit: 10 });

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="search">Buscar paciente</Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="search"
            placeholder="DNI, nombre, apellido o email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Ingresa al menos 3 caracteres para buscar
        </p>
      </div>

      {/* Paciente seleccionado */}
      {selectedPatient && (
        <Card className="border-l-4 border-l-success animate-slide-down">
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-card-foreground">
                {selectedPatient.firstName} {selectedPatient.lastName}
              </p>
              <p className="text-sm text-muted-foreground">DNI: {selectedPatient.dni}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resultados de búsqueda */}
      {searchQuery.length >= 3 && !selectedPatient && (
        <div className="space-y-2">
          {isSearching ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">Buscando pacientes...</p>
            </div>
          ) : users.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">No se encontraron pacientes</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                {users.length} resultado{users.length !== 1 ? 's' : ''} encontrado{users.length !== 1 ? 's' : ''}
              </p>
              {users.map((user, index) => (
                <Card
                  key={user.id}
                  className="hover:shadow-md transition-all cursor-pointer animate-slide-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                  onClick={() => onSelectPatient(user)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {user.profileImage ? (
                        <Image
                          src={getCdnUrl(user.profileImage)}
                          alt={`${user.firstName} ${user.lastName}`}
                          width={48}
                          height={48}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-white font-bold">
                          {user.firstName[0]}{user.lastName[0]}
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-semibold text-card-foreground">
                          {user.firstName} {user.lastName}
                        </p>
                        <div className="flex flex-col gap-1 mt-1">
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <User className="w-3 h-3" />
                            DNI: {user.dni}
                          </p>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <Mail className="w-3 h-3" />
                            {user.email}
                          </p>
                          {user.phone && (
                            <p className="text-sm text-muted-foreground flex items-center gap-2">
                              <Phone className="w-3 h-3" />
                              {user.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
