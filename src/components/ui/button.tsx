import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-brand text-white shadow-[0_10px_24px_-10px_rgba(226,103,47,0.75)] hover:bg-brand-hover hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-10px_rgba(226,103,47,0.65)] active:translate-y-0",
        ink: "bg-ink text-white hover:bg-ink-soft hover:-translate-y-0.5",
        outline:
          "border border-ink/15 bg-white text-ink hover:border-ink/30 hover:bg-slate-50",
        ghost: "text-ink hover:bg-ink/5",
        whatsapp:
          "bg-[#25D366] text-[#0B2E1B] hover:bg-[#20BD5B] hover:-translate-y-0.5",
      },
      size: {
        default: "h-12 px-6",
        sm: "h-10 rounded-lg px-4 text-sm",
        lg: "h-14 rounded-2xl px-7 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
