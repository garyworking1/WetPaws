import React from 'react';
import SignUp from '../auth/SignUp';
import SignIn from '../auth/SignIn';

const AuthPage = () => {
  return (
    <div>
      <SignUp />
      <SignIn />
    </div>
  );
};

export default AuthPage;