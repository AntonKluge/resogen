import { commonStyles } from '@/app/styles/common';
import { IconButton } from '../special/IconButton';
import { BaseContainer } from './BaseContainer';

interface TextContainerProps {
  title: string;
  add?: () => void;
  children: React.ReactNode;
  className?: string;
}

export function BaseNamedContainer({
  title,
  add,
  children,
  className,
}: TextContainerProps) {
  return (
    <BaseContainer className={`pt-3 min-h-15 mt-5 ${className}`}>
      <div className={commonStyles.titleContainer}>
        <h1 className={commonStyles.title}>{title}</h1>
        {add && <IconButton onClick={add} variant="add" />}
      </div>
      {children}
    </BaseContainer>
  );
}
