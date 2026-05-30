export function WaveBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-[oklch(0.96_0.10_225)] to-[oklch(0.94_0.12_235)]" />

      {/* SVG waves */}
      <svg
        className="absolute bottom-0 left-0 w-full opacity-40"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        focusable="false"
      >
        <title>Decorative wave background</title>
        <path
          fill="oklch(0.72 0.18 240 / 0.18)"
          d="M0,160 C360,280 720,40 1080,160 C1260,220 1380,180 1440,160 L1440,320 L0,320 Z"
        />
        <path
          fill="oklch(0.62 0.22 245 / 0.10)"
          d="M0,200 C240,120 480,280 720,200 C960,120 1200,260 1440,200 L1440,320 L0,320 Z"
        />
        <path
          fill="oklch(0.52 0.22 240 / 0.07)"
          d="M0,240 C300,180 600,300 900,240 C1100,200 1300,260 1440,240 L1440,320 L0,320 Z"
        />
      </svg>

      {/* Floating orbs for depth */}
      <div className="absolute top-[-10%] right-[-5%] w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute top-[30%] left-[-8%] w-72 h-72 rounded-full bg-secondary/10 blur-3xl" />
    </div>
  );
}
