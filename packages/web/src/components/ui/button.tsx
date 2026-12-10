import type { ComponentProps } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva('ui-button', {
  variants: { variant: { outline: 'ui-outline', ghost: 'ui-ghost' } },
  defaultVariants: { variant: 'outline' },
});

export function Button({
  className,
  variant,
  asChild = false,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: 'outline' | 'ghost'; asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button';
  return <Comp type={type} className={cn(buttonVariants({ variant }), className)} {...props} />;
}
