import React from 'react';
import { motion } from 'framer-motion';

export default function ActionButton({ 
  onClick, 
  children, 
  disabled = false, 
  variant = 'primary',
  size = 'md',
  icon,
  className = ''
}) {
  const variants = {
    primary: 'bg-gradient-to-br from-amber-700 via-amber-800 to-amber-900 hover:from-amber-600 hover:via-amber-700 hover:to-amber-800 text-amber-50 shadow-xl border-2 border-amber-600/40',
    secondary: 'bg-gradient-to-br from-stone-700 via-stone-800 to-stone-900 hover:from-stone-600 hover:via-stone-700 hover:to-stone-800 text-stone-100 shadow-xl border-2 border-stone-600/40',
    success: 'bg-gradient-to-br from-green-700 via-green-800 to-green-900 hover:from-green-600 hover:via-green-700 hover:to-green-800 text-green-50 shadow-xl border-2 border-green-600/40',
    danger: 'bg-gradient-to-br from-red-700 via-red-800 to-red-900 hover:from-red-600 hover:via-red-700 hover:to-red-800 text-red-50 shadow-xl border-2 border-red-600/40'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm rounded-lg',
    md: 'px-5 py-2.5 text-base rounded-xl',
    lg: 'px-7 py-3.5 text-lg rounded-2xl'
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02, y: disabled ? 0 : -2 }}
      whileTap={{ scale: disabled ? 1 : 0.96 }}
      onClick={onClick}
      disabled={disabled}
      className={`
        ${variants[variant]} ${sizes[size]}
        font-bold shadow-2xl transition-all
        disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100
        flex items-center justify-center gap-2
        relative overflow-hidden
        ${className}
      `}
      style={{
        textShadow: '0 2px 4px rgba(0,0,0,0.5)',
        boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.4)'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-50" />
      {icon && <span className="text-lg relative z-10">{icon}</span>}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}