import Image from "next/image";
import { profile } from "@/lib/config";

export default function Hero() {
  return (
    <section id="top" className="hero" data-track="Side A · Intro">
      <div className="hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span className="hero__eyebrow-line" />
            PORTFOLIO / {profile.cardId}
          </p>
          <h1 className="hero__title">
            {profile.name}<span className="hero__period">.</span>
          </h1>
          <p className="hero__role">{profile.role}</p>
          <p className="hero__tag">{profile.tagline}</p>
          <div className="hero__actions">
            <a className="btn btn--solid" href={profile.ctaPrimary.href}>
              {profile.ctaPrimary.label}
            </a>
            <a className="btn" href={profile.ctaSecondary.href} target="_blank" rel="noopener noreferrer">
              {profile.ctaSecondary.label}
            </a>
          </div>
        </div>

        <div className="hero__visual" aria-label={`Foto ${profile.name}`}>
          <span className="hero__visual-index" aria-hidden="true">01 / 03</span>
          <div className="hero__portrait">
            <Image
              src={profile.photo}
              alt={`Potret ${profile.name}`}
              fill
              priority
              sizes="(max-width: 820px) 68vw, 34vw"
            />
            <div className="hero__photo-caption" aria-hidden="true">
              <span>{profile.name}</span>
              <span>{profile.cardId}</span>
            </div>
          </div>
          <p className="hero__side-label">WEB<br />& VISUAL</p>
        </div>
      </div>

      <div className="hero__footer">
        <span>WEB DEVELOPMENT <i /> VISUAL DESIGN</span>
        <a href="#work">SCROLL TO EXPLORE <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  );
}
