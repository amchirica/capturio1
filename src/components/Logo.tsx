// Logo component that displays the Kapturio logo with primary color tinting
// Uses CSS filter to recolor the black logo to match the app's primary/golden color

interface LogoProps {
  className?: string;
  size?: number;
}

export function Logo({ className = '', size = 28 }: LogoProps) {
  return (
    <img
      src="/logo-kapturio.png"
      alt="Kapturio Copilot"
      width={size}
      height={size}
      className={`logo-primary ${className}`}
      style={{ 
        filter: 'brightness(0) saturate(100%) invert(62%) sepia(85%) saturate(1200%) hue-rotate(5deg) brightness(102%) contrast(95%)',
      }}
    />
  );
}
