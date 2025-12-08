import React, { useState, useEffect } from 'react';
import PageTransition from './components/game/PageTransition';

export default function Layout({ children, currentPageName }) {
  const [page, setPage] = useState(currentPageName);

  useEffect(() => {
    if (currentPageName !== page) {
      setPage(currentPageName);
    }
  }, [currentPageName, page]);

  return (
    <PageTransition pageName={currentPageName}>
      {children}
    </PageTransition>
  );
}