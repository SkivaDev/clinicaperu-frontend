"use client"
import { useAuth } from '@/hooks/useAuth';
import WeekCalendar from '@/components/calendar/WeekCalendar';
import { CalendarScope } from '@/types/calendar';
import React from 'react'

const PatientDashboardPage = () => {

    const { user } = useAuth();


  return (
    <div>
        <h1>PatientPage</h1>
        <div>
            datos del paciente:
            <div>
                <p>Nombre: {user?.firstName}</p>
                <p>Apellido: {user?.lastName}</p>
                <p>Correo: {user?.email}</p>
                <p>Telefono: {user?.phone}</p>
                <p>Fecha de nacimiento: {user?.dayOfBirth}</p>
                <p>Genero: {user?.gender}</p>
                <p>Estado: </p>
            </div>
        </div>
        <div className="mt-6">
            <h2 className="text-lg font-semibold mb-2">Disponibilidad semanal</h2>
            <WeekCalendar scope={CalendarScope.PATIENT} includeUnavailable={false} />
        </div>
    </div>
  )
}

export default PatientDashboardPage