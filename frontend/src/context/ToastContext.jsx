import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const toast = {
    success: (msg) => showToast(msg, 'success'),
    error: (msg) => showToast(msg, 'error'),
    info: (msg) => showToast(msg, 'info'),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-3">
        {toasts.map(t => (
          <div 
            key={t.id} 
            className={`min-w-[260px] max-w-[calc(100vw-2rem)] px-6 py-4 rounded-card shadow-float text-white font-medium text-sm flex items-center gap-3 transform transition-all animate-[slideIn_0.3s_ease-out_forwards]
              ${t.type === 'success' ? 'bg-success' : t.type === 'error' ? 'bg-error' : 'bg-primary'}
            `}
          >
            {t.type === 'success' && <span>✅</span>}
            {t.type === 'error' && <span>⚠️</span>}
            {t.type === 'info' && <span>ℹ️</span>}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
