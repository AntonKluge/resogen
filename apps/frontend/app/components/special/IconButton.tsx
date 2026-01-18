import { BaseButton } from '../common/BaseButton';
import { Plus, X } from 'lucide-react';
interface IconButtonProps {
  onClick: () => void;
  variant?: 'add' | 'remove';
}

export function IconButton({ onClick, variant = 'add' }: IconButtonProps) {
  const positionStyles = {
    add: 'absolute -right-3 top-1/2 translate-x-1/4 -translate-y-1/2',
    remove: 'absolute -right-2 -top-2',
  };

  const icon = variant === 'add' ? Plus : X;

  return (
    <BaseButton
      Icon={icon}
      onClick={onClick}
      variant={variant}
      className={`${positionStyles[variant]}`}
    />
  );
}
