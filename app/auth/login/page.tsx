import React from "react";
import LoginForm from "../../../components/auth/LoginForm";
import Image from "next/image";

const LoginPage = () => {
  return (
    <div>
      <div className="flex w-full h-screen">
        <div className="flex-1">
          <div className="flex flex-col gap-[100px] py-[50px]">
            <div className="flex items-center justify-start mx-auto max-w-[600px] w-full">
              <Image
                src="/images/logo.png"
                alt="Logo"
                width={200}
                height={37.5}
                className="w-[200px] h-auto"
              />
            </div>

            <div>
              <LoginForm />
            </div>
          </div>
        </div>
        <div className="flex-1">
          <Image
            src="/images/doctor-login.png"
            alt="Doctor Login"
            width={720}
            height={1024}
            className="w-full h-full object-cover rounded-l-3xl"
          />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
