import React from 'react';

interface ProtectedLayoutProps {
  children: React.ReactNode;
}

/**
 * Layout para páginas protegidas
 * El ChatBot ahora está integrado en la navbar superior
 */
const ProtectedLayout: React.FC<ProtectedLayoutProps> = ({ children }) => {
  return (
    <>
      {children}
    </>
  );
};

export default ProtectedLayout;
