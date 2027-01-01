import type { Metadata } from "next";
import { WelcomeScreen } from "@/components/welcome/WelcomeScreen";

export const metadata: Metadata = {
  title: "Welcome | TenderPaws Veterinary Clinic",
  description:
    "Thoughtful care, happy companions and healthier lives. Welcome to TenderPaws Veterinary Clinic.",
  openGraph: {
    title: "TenderPaws Veterinary Clinic",
    description: "Every little paw deserves great care.",
    images: ["/mascots/golden-puppy/tp-mascot-golden-master.webp"],
  },
};

export default function Home() {
  return <WelcomeScreen />;
}
