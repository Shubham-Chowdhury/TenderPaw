import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="not-found-page">
      <div className="not-found-card">
        <div className="not-found-art" aria-hidden="true">
          <picture>
            <source
              srcSet="/tenderpaws-assets/scenes/kitten-search.webp"
              type="image/webp"
            />
            <img
              src="/tenderpaws-assets/scenes/kitten-search.png"
              alt=""
              width={390}
              height={383}
              decoding="async"
            />
          </picture>
        </div>
        <p className="eyebrow">404 · TenderPaws</p>
        <h1>We couldn&apos;t find that page</h1>
        <p className="not-found-copy">
          Our curious kitten searched everywhere, but this link may have moved or
          does not exist. Let&apos;s get you back to the clinic.
        </p>
        <Link className="btn not-found-cta" href="/en">
          Back to TenderPaws <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
