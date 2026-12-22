import React from 'react';
import {
  Calculator,
  Code2,
  FileStack,
  FileText,
  Image as ImageIcon,
  Wrench,
} from 'lucide-react';
import { ToolCategoryId } from '../types/platform';

export const CategoryIcon: React.FC<{ category: ToolCategoryId; className?: string }> = ({
  category,
  className = 'w-5 h-5',
}) => {
  switch (category) {
    case 'pdf':
      return <FileStack className={className} aria-hidden="true" />;
    case 'image':
      return <ImageIcon className={className} aria-hidden="true" />;
    case 'text':
      return <FileText className={className} aria-hidden="true" />;
    case 'developer':
      return <Code2 className={className} aria-hidden="true" />;
    case 'calculator':
      return <Calculator className={className} aria-hidden="true" />;
    case 'productivity':
      return <Wrench className={className} aria-hidden="true" />;
  }
};
