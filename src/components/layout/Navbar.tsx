import { AnimatedLink } from "../ui/AnimatedLink";
import { MagneticButton } from "../ui/MagneticButton";

export function Navbar() {
  return (
    <header className="masthead relative z-10 flex items-center justify-between">
      <a className="wordmark" href="#home" aria-label="FORME home">FORME®</a>
      <nav aria-label="Main" className="flex items-center">
        <AnimatedLink target="studio">Studio</AnimatedLink>
        <AnimatedLink target="services">Services</AnimatedLink>
        <AnimatedLink target="artists">Artists</AnimatedLink>
      </nav>
      <MagneticButton />
    </header>
  );
}
