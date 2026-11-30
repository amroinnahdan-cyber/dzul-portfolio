/**
 * Logo Studio Elevate — glyph tiga lempeng bertingkat,
 * digambar ulang bersih sebagai SVG (dari poster "Systems That Move Businesses Forward.").
 * Warna mengikuti `currentColor`.
 */
export const ELEVATE_PATHS = [
  'M74.81 49.38L77.56 49.38L77.56 80.55L56.61 98.50L0.00 100.00L0.00 82.29L14.71 73.32L17.96 68.83L20.70 68.83L22.44 65.84L55.11 65.84L74.81 49.63Z',
  'M76.31 23.94L77.56 44.64L73.07 49.13L70.32 49.13L53.62 62.59L25.44 62.59L25.44 46.38L28.43 43.39L31.17 43.39L38.90 35.91L62.59 35.91L76.31 24.19Z',
  'M74.81 0.00L77.56 0.00L77.56 22.19L70.32 25.19L62.59 32.67L49.38 32.67L49.38 17.96L74.81 0.25Z',
];

export default function LogoElevate({ className = '' }) {
  return (
    <svg viewBox="0 0 78 100" fill="currentColor" className={className} role="img" aria-label="Logo Studio Elevate">
      {ELEVATE_PATHS.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
