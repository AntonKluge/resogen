import { type LucideIcon } from 'lucide-react';
import { type ButtonHTMLAttributes } from 'react';

interface BaseButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  Icon?: LucideIcon;
  variant?: 'add' | 'remove' | 'ghost';
  children?: React.ReactNode;
}

export function BaseButton({
  Icon,
  variant = 'ghost',
  children,
  className = '',
  ...props
}: BaseButtonProps) {
  const baseStyles =
    'flex items-center justify-center transition-all duration-200 ease-in-out';

  const variantStyles = {
    add: 'bg-green-500 hover:bg-green-600 text-white rounded-full w-5 h-5 border-2 border-black',
    remove:
      'bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 border-2 border-black',
    ghost: 'bg-transparent hover:bg-gray-100 text-black rounded-lg px-2 py-1',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon className={variant === 'ghost' ? 'w-4 h-4' : 'w-3 h-3'} />}
      {children}
    </button>
  );
}
