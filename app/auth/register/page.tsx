import RegisterForm from '@/components/auth/RegisterForm'
import Image from 'next/image'
import React from 'react'

const RegisterPage = () => {
  return (
    <div>
      <div className="flex w-full">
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
              <RegisterForm />
            </div>
          </div>
        </div>
        {/* <div className="flex-1 sticky top-0 overflow-y-auto h-[calc(100vh-5rem)]"> */}
        <div className="flex-1 h-screen sticky top-0 overflow-y-auto">
          <Image
            src="/images/picture-register.png"
            alt="Picture Register"
            width={720}
            height={1024}
            className="w-full h-full object-cover rounded-l-3xl"
          />
        </div>
      </div>
    </div>
  )
}

export default RegisterPage