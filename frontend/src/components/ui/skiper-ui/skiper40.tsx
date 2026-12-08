import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * Skiper 40 Animated Link — React + Tailwind CSS
 * Inspired by and adapted from Skiper UI (https://skiper-ui.com/components)
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI (https://skiper-ui.com)
 */

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  children: React.ReactNode;
  to?: string;
  href?: string;
  className?: string;
}

export const Link000 = ({ children, to, href = "#", className, ...props }: LinkProps) => {
  const destination = to || href;
  const isExternal = destination.startsWith("http") || destination.startsWith("mailto");

  const commonClasses = cn(
    "group relative inline-flex items-center cursor-pointer",
    className,
    "before:pointer-events-none before:absolute before:bottom-0 before:left-0 before:h-[0.08em] before:w-full before:bg-current before:content-['']",
    "before:origin-right before:scale-x-0 before:transition-transform before:duration-300 before:ease-[cubic-bezier(0.4,0,0.2,1)]",
    "hover:before:origin-left hover:before:scale-x-100"
  );

  if (!isExternal && to) {
    return (
      <RouterLink to={to} className={commonClasses} {...(props as any)}>
        {children}
      </RouterLink>
    );
  }

  return (
    <a href={destination} className={commonClasses} {...props}>
      {children}
    </a>
  );
};

export const Link001 = ({ children, to, href = "#", className, ...props }: LinkProps) => {
  const destination = to || href;
  const isExternal = destination.startsWith("http") || destination.startsWith("mailto");

  const commonClasses = cn(
    "group relative inline-flex items-center cursor-pointer",
    "before:pointer-events-none before:absolute before:left-0 before:bottom-0 before:h-[0.08em] before:w-full before:bg-current before:content-['']",
    "before:origin-right before:scale-x-0 before:transition-transform before:duration-300 before:ease-[cubic-bezier(0.4,0,0.2,1)]",
    "hover:before:origin-left hover:before:scale-x-100",
    className
  );

  const icon = (
    <svg
      className="ml-[0.35em] size-[0.65em] translate-y-0.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
      fill="none"
      viewBox="0 0 10 10"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (!isExternal && to) {
    return (
      <RouterLink to={to} className={commonClasses} {...(props as any)}>
        {children}
        {icon}
      </RouterLink>
    );
  }

  return (
    <a href={destination} className={commonClasses} {...props}>
      {children}
      {icon}
    </a>
  );
};

export const Link004 = ({ children, to, href = "#", className, ...props }: LinkProps) => {
  const destination = to || href;
  const isExternal = destination.startsWith("http") || destination.startsWith("mailto");

  const commonClasses = cn(
    "group relative inline-flex items-center px-2 py-0.5 rounded cursor-pointer",
    className,
    "before:pointer-events-none before:absolute before:inset-0 before:w-full before:bg-current before:opacity-10 before:content-['']",
    "before:origin-center before:scale-0 before:transition-all before:duration-300 before:ease-[cubic-bezier(0.4,0,0.2,1)]",
    "hover:before:scale-100"
  );

  if (!isExternal && to) {
    return (
      <RouterLink to={to} className={commonClasses} {...(props as any)}>
        {children}
      </RouterLink>
    );
  }

  return (
    <a href={destination} className={commonClasses} {...props}>
      {children}
    </a>
  );
};

export const Link005 = ({ children, to, href = "#", className, ...props }: LinkProps) => {
  const destination = to || href;
  const isExternal = destination.startsWith("http") || destination.startsWith("mailto");

  const commonClasses = cn(
    className,
    "group relative inline-flex items-center px-2 py-0.5 cursor-pointer font-medium",
    "before:pointer-events-none before:absolute before:inset-0 before:w-full before:bg-[var(--primary)]/15 before:rounded-md before:content-['']",
    "before:scale-x-0 before:transition-all before:duration-300 before:ease-[cubic-bezier(0.4,0,0.2,1)]",
    "before:origin-left hover:before:scale-x-100"
  );

  const icon = (
    <svg
      className="ml-[0.4em] size-[0.6em] -translate-x-1 rotate-45 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
      fill="none"
      viewBox="0 0 10 10"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (!isExternal && to) {
    return (
      <RouterLink to={to} className={commonClasses} {...(props as any)}>
        {children}
        {icon}
      </RouterLink>
    );
  }

  return (
    <a href={destination} className={commonClasses} {...props}>
      {children}
      {icon}
    </a>
  );
};
