import { commonStyles } from '@/app/styles/common';
import { IconButton } from '../special/IconButton';

interface BaseFieldProps {
  children: React.ReactNode;
  onRemove?: () => void;
}

export function BaseField({ children, onRemove }: BaseFieldProps) {
  return (
    <div
      className={`${commonStyles.editorContainer} border-2 border-black rounded-lg min-h-10 relative group m-1`}
    >
      {children}
      {onRemove && <IconButton onClick={onRemove} variant="remove" />}
    </div>
  );
}
