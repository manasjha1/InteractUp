const compassTicks = Array.from({ length: 25 }, (_, index) => {
  const angle = Math.PI + (Math.PI * index) / 24;
  const major = index % 3 === 0;
  const outerRadius = 370;
  const innerRadius = major ? 349 : 357;

  return {
    x1: 400 + Math.cos(angle) * outerRadius,
    y1: 400 + Math.sin(angle) * outerRadius,
    x2: 400 + Math.cos(angle) * innerRadius,
    y2: 400 + Math.sin(angle) * innerRadius,
    major,
  };
});

const lowerTicks = Array.from({ length: 23 }, (_, index) => {
  const angle = (Math.PI * (index + 1)) / 24;
  const major = (index + 1) % 3 === 0;
  const outerRadius = 370;
  const innerRadius = major ? 349 : 357;

  return {
    x1: 400 + Math.cos(angle) * outerRadius,
    y1: 400 + Math.sin(angle) * outerRadius,
    x2: 400 + Math.cos(angle) * innerRadius,
    y2: 400 + Math.sin(angle) * innerRadius,
    major,
  };
});

const compassNumbers = Array.from({ length: 7 }, (_, index) => {
  const svgAngleDeg = 270 - index * 30;
  const angleRad = (svgAngleDeg * Math.PI) / 180;
  const labelRadius = 276;
  const x = 400 + Math.cos(angleRad) * labelRadius;
  const y = 400 + Math.sin(angleRad) * labelRadius;
  const uprightRotation = -(90 + index * 30);

  return {
    label: String(index + 1).padStart(2, "0"),
    x,
    y,
    uprightRotation,
  };
});

export function HeroVisual() {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg
        className="hero-compass"
        data-hero-compass
        viewBox="0 0 800 800"
        role="presentation"
        focusable="false"
      >
        <path
          className="hero-compass-outer"
          d="M30 400 A370 370 0 0 1 770 400"
        />
        <path
          className="hero-compass-outer hero-compass-outer-lower"
          d="M770 400 A370 370 0 0 1 30 400"
          opacity="0.32"
        />
        <path
          className="hero-compass-inner"
          d="M92 400 A308 308 0 0 1 708 400"
        />
        <path
          className="hero-compass-inner hero-compass-inner-lower"
          d="M708 400 A308 308 0 0 1 92 400"
          opacity="0.28"
        />
        {compassTicks.map((tick, index) => (
          <line
            key={index}
            className={
              tick.major ? "hero-compass-tick is-major" : "hero-compass-tick"
            }
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
          />
        ))}
        {lowerTicks.map((tick, index) => (
          <line
            key={`lower-${index}`}
            className={
              tick.major ? "hero-compass-tick is-major" : "hero-compass-tick"
            }
            opacity="0.32"
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
          />
        ))}
        {compassNumbers.map((item, index) => (
          <text
            key={item.label}
            className="hero-compass-label hero-compass-number"
            data-compass-number={index}
            x={item.x}
            y={item.y}
            dominantBaseline="central"
            transform={`rotate(${item.uprightRotation} ${item.x} ${item.y})`}
            style={{ opacity: 0 }}
          >
            {item.label}
          </text>
        ))}
        <path className="hero-compass-needle" d="M400 402 L400 236" />
        <circle className="hero-compass-center" cx="400" cy="236" r="7" />
        <path className="hero-compass-marker" d="M400 400 L400 207" />
      </svg>
    </div>
  );
}
