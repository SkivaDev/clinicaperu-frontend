import React from 'react'
import LoginForm from '../../../components/auth/LoginForm';
import Image from 'next/image';

const LoginPage = () => {

  return (
    <div>
        <div className='h-[80px] bg-red-200 flex items-center pl-[30px]'>
            <Image src="/images/logo.png" alt="Logo" width={200} height={200}/>
        </div>
        <div className='h-[calc(100vh-80px)] pt-[30px] '>
            <LoginForm />
        </div>
    </div>
  )
}

export default LoginPage