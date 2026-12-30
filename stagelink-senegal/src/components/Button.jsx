import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-primary-700 text-white hover:bg-primary-900 active:bg-primary-900 shadow-soft",
  secondary:
    "bg-white text-ink-900 border border-mist-200 hover:border-primary-600 hover:text-primary-700",
  ghost: "text-ink-900 hover:bg-mist",
  accent: "bg-accent-500 text-white hover:bg-accent-600 shadow-soft",
  danger: "bg-danger-100 text-danger-500 hover:bg-danger-100/70",
};

const SIZES = {
  sm: "text-sm px-3.5 py-2 gap-1.5",
  md: "text-sm px-5 py-2.5 gap-2",
  lg: "text-base px-6 py-3.5 gap-2",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  icon: Icon,
  iconPosition = "left",
  loading = false,
  disabled = false,
  type,
  fullWidth = false,
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex items-center justify-center rounded-full font-medium
        transition duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed
        ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
      {...(Component === "button"
        ? { type: type || "button", disabled: loading || disabled }
        : {})}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {!loading && Icon && iconPosition === "left" && <Icon size={16} />}
      {children}
      {!loading && Icon && iconPosition === "right" && <Icon size={16} />}
    </Component>
  );
}
