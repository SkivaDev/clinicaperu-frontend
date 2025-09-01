"use client";
import React, { useEffect } from "react";
import { SubmitHandler, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { LoginFormData, loginSchema } from "@/lib/validations";
import { CheckCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";


const LoginForm = () => {

    const { login, isLoginLoading, loginError, isAuthenticated } = useAuth();
    const router = useRouter();

    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        mode: "onChange",
      })

      useEffect(() => {
        if (isAuthenticated) {
          router.replace("/auth/dashboard");
        }
      }, [isAuthenticated, router]);
    
      // 👇 Si ya está autenticado, no muestres el formulario (evitas flicker visual)
      if (isAuthenticated) {
        return (
          <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          </div>
        );
      }
    

      // const mutation = useMutation({
      //   mutationFn: (data: LoginFormData) => apiClient.post("/auth/login", data),
      //   onSuccess: () => {
      //     setTimeout(() => router.push("/auth/dashboard"), 2000);
      //   },
      // })


      const onSubmit: SubmitHandler<LoginFormData> = (data: LoginFormData) => {
        console.log("Login data:", data)
        login(data);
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
