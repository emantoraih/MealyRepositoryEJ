import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface CTAButtonProps {
  href: string;
  variant?: 'primary' | 'secondary' | 'tertiary';
  children: ReactNode;
}

export default function CTAButton({ href, variant = 'primary', children }: CTAButtonProps) {
  const baseClasses = "inline-block px-6 py-3 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";

  const variants = {
    primary: "bg-[var(--accent)] text-white hover:opacity-90 focus:ring-[var(--accent)]",
    secondary: "bg-white text-gray-900 hover:bg-gray-50 focus:ring-gray-300",
    tertiary: "bg-white/10 text-white border-2 border-white hover:bg-white/20 focus:ring-white"
  };

  return (
    <Link to={href} className={`${baseClasses} ${variants[variant]}`}>
      {children}
    </Link>
  );
}
