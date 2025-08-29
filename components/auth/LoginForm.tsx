"use client";
import React from "react";
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"


const loginSchema = z.object({
    dni: z.string().min(8, "El DNI debe tener al menos 8 caracteres"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  })

  type LoginFormData = z.infer<typeof loginSchema>

const LoginForm = () => {
    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
      })

      const onSubmit = (data: LoginFormData) => {
        console.log("Login data:", data)
        // Aquí podrías llamar a un Server Action o fetch a tu backend
      }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="mx-auto max-w-[500px] w-full py-[32px] px-[64px] flex flex-col gap-4 rounded-4xl bg-white text-black shadow-2xl">
        <h1 className="text-4xl font-bold text-center">Iniciar sesión</h1>
        <p className="text-sm text-wrap text-center">
          Puedes reservar tus citas médicas el mismo día y puedes pagarla tan
          sólo con un click.
        </p>
        <div className="flex flex-col gap-2 w-full">
          <p className="font-semibold text-sm">Número de documento</p>
          <div className=" flex items-center">
            <div className="rounded-l-md border w-[100px] border-gray-400 p-2 px-4 font-semibold">DNI</div>
            <input {...register("dni", { required: true })} type="number" placeholder="Nro de documento" className="rounded-r-md border w-full border-gray-400 p-2 px-4" />
            {errors.dni && <span>This field is required</span>}
          </div>
        </div>
        <div className="flex flex-col gap-2 w-full">
          <p className="font-semibold text-sm">Contraseña</p>
          <input {...register("password", { required: true })} type="password" placeholder="Contraseña" className="rounded-md border w-full border-gray-400 p-2 px-4" />
          {errors.password && <span>This field is required</span>}
        </div>
        <div className="w-full text-center">
          <a href="" className="text-sm font-semibold cursor-pointer underline">
            ¿Olvidaste tu contraseña?
          </a>
        </div>
        <button
          type="submit"
          className="w-fit mx-auto px-6 py-2 font-semibold bg-blue-500 text-white rounded-2xl"
        >
          Ingresar
        </button>
      </div>
    </form>
  );
};

export default LoginForm;
