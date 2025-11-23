import React from 'react';
const NotFoundPage: React.FC = () => {
  return <div className="min-h-screen flex flex-col items-center justify-center text-red-600">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="text-xl mt-2">Página não encontrada!</p>
  </div>;
};
export default NotFoundPage;