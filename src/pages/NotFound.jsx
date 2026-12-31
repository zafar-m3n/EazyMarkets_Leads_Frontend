import React from "react";
import { Link } from "react-router-dom";
import { buttonClass } from "@/components/ui/buttonClass";
import Logo from "@/components/ui/Logo";

const NotFound = () => (
  <div className="flex min-h-dvh flex-col items-center justify-center gap-10 px-6 text-center">
    <Logo />
    <div>
      <p className="font-display text-7xl font-semibold tracking-tight text-accent-ink tabular-nums">404</p>
      <h1 className="mt-3 font-display text-2xl font-semibold">This page does not exist</h1>
      <p className="mt-2 text-muted">The link may be old or mistyped.</p>
    </div>
    {/* The start page sends each person to their own dashboard, or to the login page */}
    <Link to="/" className={buttonClass()}>
      Go to my dashboard
    </Link>
  </div>
);

export default NotFound;
