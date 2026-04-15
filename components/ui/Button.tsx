import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps): React.ReactElement {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
        size === 'md' && 'px-4 py-2 text-sm',
        size === 'sm' && 'px-3 py-1.5 text-xs',
        variant === 'primary' &&
          'bg-indigo-600 text-white hover:bg-indigo-500 focus-visible:outline-indigo-600',
        variant === 'secondary' &&
          'bg-white text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50',
        variant === 'danger' &&
          'bg-red-600 text-white hover:bg-red-500 focus-visible:outline-red-600',
        variant === 'ghost' && 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
