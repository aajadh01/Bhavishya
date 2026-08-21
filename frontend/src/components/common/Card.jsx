import React from 'react';
import { motion } from 'framer-motion';

export const Card = ({
  children,
  className = '',
  onClick,
  hover = false,
  padding = 'p-5',
  border = true,
  ...props
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClick}
      className={`bg-white rounded-2xl ${border ? 'border border-slate-100' : ''} shadow-sm ${padding} ${
        hover ? 'hover:shadow-md hover:border-indigo-100 cursor-pointer transition-all duration-200' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};
