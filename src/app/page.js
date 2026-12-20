"use client";

import dynamic from "next/dynamic";

// Passwords are random, so they can only be made in the visitor's browser.
const Generator = dynamic(() => import("./Generator"), { ssr: false });

export default function Home() {
  return <Generator />;
}
