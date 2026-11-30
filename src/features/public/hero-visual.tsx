/**
 * Decorative hero visuals in the DoRoboty system (no illustrations, DESIGN.md §2):
 * "card" shows the product as a cut-out UI card, "shapes" is a quiet geometric
 * composition in neutral and soft indigo tints. Both are aria-hidden decoration.
 */
export function HeroVisual({ variant }: { variant: "card" | "shapes" }) {
  if (variant === "shapes")
    return (
      <div className="hero-shapes" aria-hidden="true">
        <span className="hero-shape hero-shape--circle" />
        <span className="hero-shape hero-shape--pill" />
        <span className="hero-shape hero-shape--square" />
        <span className="hero-shape hero-shape--dot" />
        <span className="hero-shape hero-shape--ring" />
      </div>
    );
  return (
    <div className="hero-card-stage" aria-hidden="true">
      <span className="hero-shape hero-shape--circle" />
      <span className="hero-shape hero-shape--ring" />
      <div className="hero-mock dr-card">
        <div className="hero-mock__head">
          <span className="dr-avatar dr-avatar--sm">JM</span>
          <div>
            <p className="hero-mock__name">Julia M.</p>
            <p className="hero-mock__meta">AI Operations Specialist</p>
          </div>
          <div className="hero-mock__share">
            <div className="dr-share">
              <i className="dr-share__own" style={{ width: "41%" }} />
              <i className="dr-share__assist" style={{ width: "59%" }} />
            </div>
            <span>41% sam · 59% asystent</span>
          </div>
        </div>
        <p className="hero-mock__text">
          Automatyzowałam <mark className="dr-assist">i wdrożyłam w całej organizacji</mark>{" "}
          szablony odpowiedzi dla zespołu obsługi.
        </p>
        <span className="dr-chip dr-chip--flag">Zakres poszerzony</span>
        <div className="hero-mock__question">
          <span>O co zapytać</span>
          Którą część pracy zrobiłaś sama?
        </div>
      </div>
      <div className="hero-mock hero-mock--small dr-card">
        <span className="dr-chip dr-chip--own">Bez asystenta</span>
        <div className="dr-share">
          <i className="dr-share__own" style={{ width: "100%" }} />
        </div>
      </div>
    </div>
  );
}
