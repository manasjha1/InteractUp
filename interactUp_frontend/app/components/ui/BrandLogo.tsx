export function BrandLogo({
  size = 48,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="InteractUp"
      className={className}
      style={{ filter: "drop-shadow(0 5px 5px rgb(0 0 0 / 0.18))" }}
    >
      <circle cx="34" cy="31" r="10" fill="#FF5230" />
      <path
        d="M34 53C33 65 35 79 34 91"
        stroke="#ffffff"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M58 53V76C58 87 65 94 76 94C87 94 94 87 94 76V53"
        stroke="#FF5230"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
