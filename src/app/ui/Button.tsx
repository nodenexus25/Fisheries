import * as React from 'react'
import { cn } from '../lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md'

export default function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium ring-1 ring-inset transition',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60',
        size === 'sm' ? 'px-3 py-1.5' : 'px-4 py-2',
        variant === 'primary' &&
          'bg-gradient-to-b from-teal-500 to-sky-600 text-white ring-transparent hover:from-teal-400 hover:to-sky-500',
        variant === 'secondary' &&
          'bg-slate-900 text-white ring-slate-900/10 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100',
        variant === 'ghost' &&
          'bg-transparent text-slate-900 ring-slate-200 hover:bg-slate-50 dark:text-slate-100 dark:ring-slate-800 dark:hover:bg-slate-900/60',
        variant === 'danger' &&
          'bg-red-600 text-white ring-transparent hover:bg-red-500',
        className,
      )}
      {...props}
    />
  )
}

