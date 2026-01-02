import Navbar from "@/components/header/navbar";
import React from "react";
import ClientOnboardingWrapper from "@/components/onboarding/client/ClientOnboardingWrapper";

function page() {
  return (
    <div>
      <Navbar />
      <ClientOnboardingWrapper />
    </div>
  );
}

export default page;
