export default function Button({ children, variant = "primary", className = "", ...props }) {
  const variants = {
    primary: "bg-ink text-white shadow-sm hover:bg-navy disabled:cursor-not-allowed disabled:opacity-60",
    secondary: "border border-slate-200 bg-white/90 text-ink shadow-sm hover:border-aqua/40 hover:bg-frost dark:border-white/10 dark:bg-white/10 dark:text-white",
    accent: "bg-aqua text-white shadow-sm hover:bg-teal-700",
    ghost: "bg-transparent hover:bg-black/5 dark:hover:bg-white/10"
  };
  return (
    <button className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-bold transition ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
