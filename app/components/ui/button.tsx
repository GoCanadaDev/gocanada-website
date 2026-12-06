import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "~/lib/utils"

const buttonVariants = cva(
  "rounded-full inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 dark:ring-offset-stone-950 dark:focus-visible:ring-stone-300 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border border-brandDark uppercase tracking-wide text-stone-200 bg-brand hover:bg-brandHover dark:bg-brand dark:text-stone-200 dark:hover:bg-brandHover",
        destructive:
          "bg-red-500 text-stone-100 hover:bg-red-500/90 dark:bg-red-900 dark:text-stone-100 dark:hover:bg-red-900/90",
        outline:
          "border border-stone-200 bg-stone-200 hover:bg-stone-100 hover:text-stone-800 dark:border-stone-100 dark:bg-stone-950 dark:hover:bg-stone-800 dark:hover:text-stone-100",
        secondary:
          "bg-stone-100 text-stone-800 hover:bg-stone-100/80 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-800/80",
        ghost:
          "hover:bg-stone-100 hover:text-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100",
        link: "text-stone-800 underline-offset-4 hover:underline dark:text-stone-100",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3",
        lg: "h-11 px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
