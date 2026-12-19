
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Workload", href: "/workload" },
  { label: "Scenarios", href: "/scenarios" },
  { label: "Elasticity", href: "/elasticity" },
  { label: "Network", href: "/network" },
  { label: "Monitoring", href: "/monitoring" },
  { label: "How we decide", href: "/simulator" },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6"
    >
      <Link
        href="/"
        className="text-2xl font-bold tracking-tight text-white"
      >
        Cloud<span className="text-cyan-400">Wise</span>
      </Link>

      <div className="flex flex-wrap items-center gap-1">
        {navigation.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? "border border-blue-500/20 bg-blue-500/15 text-blue-300"
                  : "border border-transparent text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
