import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { cva, type VariantProps } from 'class-variance-authority'
import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from './lib/utils'

const buttonVariants = cva(
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-mint/60 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98]',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-r from-mint to-cyan text-ink-950 shadow-[0_10px_34px_rgba(255,176,0,0.22)] hover:shadow-[0_14px_44px_rgba(255,176,0,0.32)] hover:brightness-105',
        secondary:
          'border border-white/12 bg-white/[0.055] text-neutral-100 hover:border-white/25 hover:bg-white/[0.09]',
        outline:
          'border border-mint/35 bg-mint/[0.06] text-mint-soft hover:border-mint/60 hover:bg-mint/[0.12]',
        ghost: 'text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-100',
        danger:
          'border border-danger/35 bg-danger/10 text-danger hover:border-danger/60 hover:bg-danger/16',
      },
      size: {
        sm: 'h-9 px-3 text-xs',
        md: 'h-11 px-4 text-sm',
        lg: 'h-[52px] px-6 text-[15px]',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp: any = asChild ? Slot : 'button'
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  },
)
Button.displayName = 'Button'

export function Panel({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('glass-panel rounded-3xl', className)} {...props}>
      {children}
    </div>
  )
}

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.13em]',
  {
    variants: {
      tone: {
        mint: 'border-mint/25 bg-mint/10 text-mint-soft',
        cyan: 'border-cyan/25 bg-cyan/10 text-cyan',
        amber: 'border-amber/30 bg-amber/10 text-amber',
        danger: 'border-danger/30 bg-danger/10 text-danger',
        neutral: 'border-white/12 bg-white/[0.05] text-neutral-400',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
)

export function Badge({
  tone,
  className,
  children,
}: VariantProps<typeof badgeVariants> & { className?: string; children: React.ReactNode }) {
  return <span className={cn(badgeVariants({ tone }), className)}>{children}</span>
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 text-sm text-neutral-100 outline-none transition placeholder:text-neutral-600 focus:border-mint/50 focus:bg-mint/[0.04] focus:ring-2 focus:ring-mint/10',
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = 'Input'

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  description: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-4 text-left transition hover:border-white/15 hover:bg-white/[0.04]"
    >
      <span>
        <span className="block text-sm font-semibold text-neutral-100">{label}</span>
        <span className="mt-1 block text-xs leading-relaxed text-neutral-500">{description}</span>
      </span>
      <span
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full border transition-colors',
          checked ? 'border-mint/60 bg-mint/30' : 'border-white/12 bg-white/[0.06]',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-[18px] w-[18px] rounded-full transition-all',
            checked ? 'left-[21px] bg-mint shadow-[0_0_12px_rgba(255,176,0,0.7)]' : 'left-0.5 bg-neutral-500',
          )}
        />
      </span>
    </button>
  )
}

export function Sheet({
  open,
  onOpenChange,
  title,
  eyebrow,
  children,
  footer,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  eyebrow?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay asChild>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />
        </DialogPrimitive.Overlay>
        <DialogPrimitive.Content asChild aria-describedby={undefined}>
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-ink-900 shadow-2xl outline-none"
          >
            <div className="flex items-start justify-between border-b border-white/[0.07] px-6 py-5">
              <div>
                {eyebrow && (
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.22em] text-mint">{eyebrow}</p>
                )}
                <DialogPrimitive.Title className="font-display text-xl font-bold text-white">
                  {title}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="sr-only">
                  Detailed evidence record and integrity information.
                </DialogPrimitive.Description>
              </div>
              <DialogPrimitive.Close className="rounded-lg p-2 text-neutral-500 transition hover:bg-white/[0.06] hover:text-white">
                <X className="h-4 w-4" />
              </DialogPrimitive.Close>
            </div>
            <div className="no-scrollbar flex-1 overflow-y-auto px-6 py-6">{children}</div>
            {footer && <div className="border-t border-white/[0.07] px-6 py-4">{footer}</div>}
          </motion.aside>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
