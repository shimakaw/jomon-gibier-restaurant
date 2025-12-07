import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BackButton({ to = 'Hub' }) {
  return (
    <motion.div
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
    >
      <Link to={createPageUrl(to)}>
        <button className="flex items-center gap-2 bg-stone-800/80 hover:bg-stone-700/80 text-stone-200 px-4 py-2 rounded-xl transition-colors shadow-lg">
          <ArrowLeft className="w-4 h-4" />
          <span className="font-medium text-sm">Back</span>
        </button>
      </Link>
    </motion.div>
  );
}