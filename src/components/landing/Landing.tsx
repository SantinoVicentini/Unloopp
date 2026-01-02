import React from "react";
import AuthButtons from "./AuthButtons";
import LandingHeader from "./LandingHeader";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-tech-surface">
      <div className="rounded-2xl border bg-card/80 backdrop-blur p-10 shadow-lg max-w-2xl w-full">
        <LandingHeader />
        <div className="mt-6 flex items-center gap-3">
          <AuthButtons />
        </div>
      </div>
    </div>
  );
}
