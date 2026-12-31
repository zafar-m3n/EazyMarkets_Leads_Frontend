import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);
gsap.defaults({ ease: "power3.out" });

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Animations jump to the end for people who turned motion off on their device.
export const seconds = (value) => (reducedMotion.matches ? 0 : value);

export { gsap, useGSAP };
