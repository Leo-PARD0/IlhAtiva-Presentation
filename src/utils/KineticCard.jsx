import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { cardVariants } from "@/utils/motion";

export default function KineticCard({
  children,
  className,
  accent,
  variants = cardVariants,
  as = "div",
  ...rest
}) {
  const Component = motion[as] ?? motion.div;
  return (
    <Component
      variants={variants}
      className={cn(
        "relative overflow-hidden rounded-card border border-slate-200/90 bg-surface-base/85 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md",
        accent && "border-l-4",
        className,
      )}
      style={accent ? { borderLeftColor: accent } : undefined}
      {...rest}
    >
      {children}
    </Component>
  );
}