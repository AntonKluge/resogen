import { commonStyles } from '@/app/styles/common';

interface TextContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function BaseContainer({ children, className }: TextContainerProps) {
  return (
    <div
      className={`${commonStyles.container} flex flex-col p-1 m-2 relative ${className}`}
    >
      {children}
    </div>
  );
}
