import React from "react";
import Logo from "@/components/ui/Logo";

const RINGS = [90, 170, 250, 330, 410, 490, 570];

// The rings spread out once, like a call going out.
const AuthLayout = ({ children }) => {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <div className="relative flex shrink-0 flex-col justify-between overflow-hidden bg-navy p-6 text-white lg:w-[44%] lg:p-12">
        <svg
          viewBox="-600 -600 1200 1200"
          aria-hidden="true"
          className="absolute top-1/2 left-0 h-[150%] -translate-x-1/2 -translate-y-1/2 lg:h-[110%]"
        >
          {RINGS.map((radius, i) => (
            <circle
              key={radius}
              className="auth-ring"
              style={{ animationDelay: `${i * 90}ms` }}
              r={radius}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="14"
              strokeOpacity={0.5 - i * 0.065}
            />
          ))}
        </svg>

        <div className="relative self-start rounded-xl bg-white px-4 py-3">
          <Logo />
        </div>
        <p className="relative hidden max-w-sm font-display text-5xl leading-[1.05] font-semibold tracking-tight lg:block">
          No lead left on hold.
        </p>
      </div>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
};

export default AuthLayout;
