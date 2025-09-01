"use client"
import { useAuth } from '@/hooks/useAuth';
import React from 'react'

const PatientDashboardPage = () => {

    const { user } = useAuth();


  return (
    <div>
        <h1>PatientPage</h1>
        <div>
            datos del paciente:
            <div>
                <p>Nombre: {user?.names}</p>
                <p>Apellido: {user?.fatherSurname}</p>
                <p>Correo: {user?.email}</p>
                <p>Telefono: {user?.phone}</p>
                <p>Fecha de nacimiento: {user?.dayOfBirth}</p>
                <p>Genero: {user?.gender}</p>
                <p>Estado: </p>
            </div>
        </div>

    </div>
  )
}

export default PatientDashboardPage