<script setup lang="ts">
/**
 * Auth layout — refined aviation crew portal shell for Sign In.
 * Mobile: compact centered form with Susi Air brand header.
 * Desktop (>= 1024px): editorial split-screen featuring Susi Air Cessna 208B
 * Grand Caravan fleet photography on deep maritime navy alongside the sign-in panel.
 */
</script>

<template>
  <div class="auth-layout">
    <aside class="auth-layout__showcase" aria-hidden="true">
      <picture class="auth-layout__showcase-picture">
        <source media="(min-width: 1024px)" srcset="/news/news-1@2x.webp" type="image/webp">
        <img
          src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
          alt=""
          class="auth-layout__showcase-img"
        >
      </picture>
      <div class="auth-layout__showcase-overlay" />
      <div class="auth-layout__showcase-content">
        <div class="auth-layout__showcase-logo">
          <img
            src="/susi-air-logo-dark.png"
            alt="Susi Air"
            height="34"
          >
        </div>
        <div class="auth-layout__showcase-copy">
          <span class="auth-layout__showcase-eyebrow">Flight Crew Operations</span>
          <h2 class="auth-layout__showcase-title">
            Your cockpit companion across Indonesia’s regional network.
          </h2>
          <p class="auth-layout__showcase-desc">
            Inspect active rosters, rolling FDTL limits, crew credentials, and sector logs in one operational dashboard.
          </p>
          <div class="auth-layout__showcase-pills">
            <span class="auth-layout__showcase-pill">C208B · PC-12 Fleet</span>
            <span class="auth-layout__showcase-pill">FDTL &amp; Logbook</span>
            <span class="auth-layout__showcase-pill">24/7 CRD Desk</span>
          </div>
        </div>
      </div>
    </aside>

    <div class="auth-layout__panel">
      <div class="auth-layout__brand">
        <BrandLogo :height="34" />
        <span class="auth-layout__eyebrow">Crew Operations Portal</span>
      </div>
      <main class="auth-layout__main">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped lang="scss">
.auth-layout {
  position: relative;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background:
    radial-gradient(ellipse 80% 45% at 50% -10%, rgba(14, 33, 56, 0.08) 0%, transparent 65%),
    radial-gradient(ellipse 60% 40% at 85% 105%, rgba(204, 26, 58, 0.06) 0%, transparent 60%),
    var(--color-bg);

  :global([data-theme='dark']) & {
    background:
      radial-gradient(ellipse 80% 45% at 50% -10%, rgba(23, 52, 89, 0.36) 0%, transparent 65%),
      radial-gradient(ellipse 60% 40% at 85% 105%, rgba(212, 32, 66, 0.14) 0%, transparent 60%),
      var(--color-bg);
  }

  @media (min-width: 1024px) {
    display: grid;
    grid-template-columns: 1.08fr 1fr;
  }

  &__showcase {
    display: none;

    @media (min-width: 1024px) {
      display: flex;
      position: relative;
      overflow: hidden;
      background: var(--color-showcase-navy-deep);
      border-right: 1px solid var(--color-border-subtle);

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: var(--gradient-brand-stripe);
        z-index: 3;
      }
    }
  }

  &__showcase-picture {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  &__showcase-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
  }

  &__showcase-overlay {
    position: absolute;
    inset: 0;
    background: var(--color-showcase-overlay);
    z-index: 1;
  }

  &__showcase-content {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: 100%;
    padding: var(--space-10);
    color: var(--color-showcase-fg);
  }

  &__showcase-logo {
    display: inline-flex;
    align-items: center;

    img {
      height: 34px;
      width: auto;
    }
  }

  &__showcase-copy {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    max-width: 460px;
  }

  &__showcase-eyebrow {
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-showcase-eyebrow);
  }

  &__showcase-title {
    margin: 0;
    font-size: 32px;
    font-weight: var(--fw-extrabold);
    letter-spacing: -0.025em;
    line-height: 1.15;
    color: var(--color-showcase-fg);
  }

  &__showcase-desc {
    margin: 0;
    font-size: var(--fs-md);
    line-height: 1.55;
    color: var(--color-showcase-desc);
  }

  &__showcase-pills {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-2);
  }

  &__showcase-pill {
    padding: 5px 12px;
    border-radius: var(--radius-full);
    background: var(--color-showcase-pill-bg);
    border: 1px solid var(--color-showcase-pill-border);
    backdrop-filter: blur(8px);
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    color: var(--color-showcase-pill-fg);
    letter-spacing: 0.02em;
  }

  &__panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-5);
    padding: var(--space-6) var(--space-4);

    @media (min-width: 1024px) {
      padding: var(--space-10) var(--space-8);
    }
  }

  &__brand {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);

    @media (min-width: 1024px) {
      display: none;
    }
  }

  &__eyebrow {
    font-size: var(--fs-xs);
    font-weight: var(--fw-bold);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  &__main {
    width: 100%;
    max-width: 400px;
  }
}
</style>
