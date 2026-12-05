import React, { useEffect, useRef, useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Blockquote } from '@astryxdesign/core/Blockquote';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { Layout, LayoutContent, LayoutFooter } from '@astryxdesign/core/Layout';
import { Selector } from '@astryxdesign/core/Selector';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import {
  CHAPTER_01_PARAGRAPHS,
  CHARACTERS,
  EDITION_OPTIONS,
  FAQ_ITEMS,
  QUOTES,
  STORE_LINKS,
  VOICEMAIL_BEATS,
  WAVEFORM_BARS,
} from './data/bookContent.js';

function formatSecs(secs) {
  const s = Math.max(0, Math.floor(secs));
  return `00:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Modals
  const [excerptOpen, setExcerptOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [readerFontRem, setReaderFontRem] = useState(1.22);

  // Quote carousel
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Voicemail player
  const audioRef = useRef(null);
  const rafRef = useRef(null);
  const [vmPlaying, setVmPlaying] = useState(false);
  const [vmEnded, setVmEnded] = useState(false);
  const [vmTime, setVmTime] = useState(0);
  const [vmDuration, setVmDuration] = useState(10.15);
  const [vmShowCta, setVmShowCta] = useState(false);

  // Review form
  const [rating, setRating] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewEdition, setReviewEdition] = useState('Amazon Book Edition');
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewSending, setReviewSending] = useState(false);
  const [reviewStatus, setReviewStatus] = useState(null);

  // Newsletter form
  const [subEmail, setSubEmail] = useState('');
  const [subStatus, setSubStatus] = useState(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Sync voicemail playback loop
  const syncVoicemailFrame = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 10.15;
    setVmDuration(dur);
    setVmTime(audio.currentTime || 0);
    if (audio.currentTime >= 6.1) setVmShowCta(true);

    if (!audio.paused && !audio.ended) {
      rafRef.current = requestAnimationFrame(syncVoicemailFrame);
    }
  };

  const toggleVoicemail = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      setVmEnded(false);
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  const vmProgress = Math.min(vmTime / Math.max(vmDuration, 0.1), 1);
  const activeBarCount = vmEnded ? WAVEFORM_BARS.length : Math.floor(vmProgress * WAVEFORM_BARS.length);
  let currentBeat = VOICEMAIL_BEATS[0].text;
  for (const b of VOICEMAIL_BEATS) {
    if (vmTime >= b.atSec) currentBeat = b.text;
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const name = reviewerName.trim();
    const message = reviewMessage.trim();

    if (!name) {
      setReviewStatus({ status: 'error', title: 'Please enter your name before sending.' });
      return;
    }
    if (!message) {
      setReviewStatus({ status: 'error', title: 'Please write a brief review for the author.' });
      return;
    }

    setReviewSending(true);
    setReviewStatus(null);
    try {
      const resp = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          edition: reviewEdition || 'Amazon Book Edition',
          rating,
          message,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || 'Unable to send review right now.');
      }
      setReviewStatus({
        status: 'success',
        title: data.message || 'Thank you! Your review has been sent to the author.',
      });
      setReviewerName('');
      setReviewMessage('');
      setRating(5);
    } catch (err) {
      setReviewStatus({
        status: 'error',
        title: err.message || 'Could not send review right now. Please try again.',
      });
    } finally {
      setReviewSending(false);
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    const email = subEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSubStatus({ status: 'error', title: 'Please enter a valid email address.' });
      return;
    }
    setSubStatus({
      status: 'success',
      title: 'Thank you. You’re on Fabian Zaan’s reader dispatch list for What We Buried Alive.',
    });
    setSubEmail('');
  };

  const currentQuote = QUOTES[quoteIdx];

  return (
    <>
      {/* ================= TOP NAVIGATION ================= */}
      <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
        <div className="container nav-inner">
          <nav className="nav-group nav-left" aria-label="Primary Left">
            <a href="#home" className="nav-link">Home</a>
            <a href="#story" className="nav-link">The Story</a>
            <a href="#book" className="nav-link">The Book</a>
            <a href="#characters" className="nav-link">Characters</a>
          </nav>

          <a href="#home" className="brand-mark" aria-label="Fabian Zaan Home">
            <span className="brand-monogram" aria-hidden="true">Z</span>
            <span className="brand-primary">FABIAN</span>
            <span className="brand-secondary">Z A A N</span>
          </a>

          <nav className="nav-group nav-right" aria-label="Primary Right">
            <a href="#voicemail" className="nav-link">The Voicemail</a>
            <a href="#excerpts" className="nav-link">Inside the Pages</a>
            <a href="#reviews" className="nav-link">Reviews</a>
            <button type="button" className="nav-link" onClick={() => setExcerptOpen(true)}>
              Read Ch. 01
            </button>
          </nav>

          <button
            type="button"
            className="mobile-toggle"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        {mobileOpen && (
          <div className="mobile-menu">
            <a href="#home" className="mobile-link" onClick={() => setMobileOpen(false)}>Home</a>
            <a href="#story" className="mobile-link" onClick={() => setMobileOpen(false)}>The Story</a>
            <a href="#book" className="mobile-link" onClick={() => setMobileOpen(false)}>The Book</a>
            <a href="#characters" className="mobile-link" onClick={() => setMobileOpen(false)}>Characters</a>
            <a href="#voicemail" className="mobile-link" onClick={() => setMobileOpen(false)}>The Voicemail</a>
            <a href="#excerpts" className="mobile-link" onClick={() => setMobileOpen(false)}>Inside the Pages</a>
            <a href="#reviews" className="mobile-link" onClick={() => setMobileOpen(false)}>Send a Review</a>
            <button
              type="button"
              className="mobile-link"
              onClick={() => {
                setMobileOpen(false);
                setExcerptOpen(true);
              }}
            >
              Read Chapter 01
            </button>
            <a href="#stay-in-touch" className="mobile-link" onClick={() => setMobileOpen(false)}>Stay In Touch</a>
          </div>
        )}
      </header>

      <main>
        {/* ================= HERO SECTION ================= */}
        <section className="hero" id="home">
          <div className="hero-media">
            <img
              src="assets/hero-mist-river.jpg"
              alt="A woman in a dark coat standing beside a misty northern river at twilight"
              className="hero-bg"
            />
            <div className="hero-vignette" />
          </div>

          <div className="hero-monogram" aria-hidden="true">Z</div>

          <div className="container hero-content">
            <div className="hero-copy">
              <div className="eyebrow-row">
                <span className="eyebrow-line" />
                <span className="eyebrow-text">FABIAN ZAAN</span>
              </div>

              <h1 className="hero-title">
                <span className="title-line">WHAT WE</span>
                <span className="title-line title-accent">BURIED ALIVE</span>
              </h1>

              <p className="hero-tagline">TWELVE YEARS MISSING. ONE IMPOSSIBLE CALL.</p>
              <p className="hero-signature" aria-hidden="true">Fabian Zaan</p>
              <p className="hero-subtitle">
                A Psychological Thriller Book of Secrets, Captivity &amp; Sisterhood
              </p>

              <div className="hero-actions">
                <Button
                  variant="primary"
                  size="lg"
                  label="Read Chapter 01"
                  onClick={() => setExcerptOpen(true)}
                />
                <Button
                  variant="secondary"
                  size="lg"
                  label="Play the Voicemail"
                  href="#voicemail"
                />
              </div>
            </div>
          </div>

          <a href="#story" className="scroll-cue" aria-label="Scroll to story">
            <span className="scroll-cue-line" />
          </a>
        </section>

        {/* ================= THE PREMISE / EDITORIAL SPLIT ================= */}
        <section className="story-section" id="story">
          <div className="container">
            <div className="section-eyebrow">
              <span>TWELVE YEARS &amp; EIGHT MONTHS OF SILENCE</span>
              <span className="rule" />
            </div>

            <h2 className="section-heading">
              NO TRUTH STAYS BURIED<br />
              IN THE RIVER FOREVER.
            </h2>

            <div className="story-grid">
              <div className="story-left">
                <p className="lead-callout">
                  SOME SISTERS VANISH INTO WATER.<br />
                  OTHERS CALL FROM BEHIND A LOCKED DOOR.
                </p>

                <div className="story-prose">
                  <p>
                    The first time defense attorney <strong>Wren Vale</strong> hears her sister’s voice in
                    twelve years, she is standing in a courthouse bathroom trying to scrub another woman’s
                    blood out of her sleeve. Her phone has one missed call from an unknown number—and a
                    chilling voicemail.
                  </p>
                  <p>
                    <em>“Wren?”</em> Then a scrape, hurried breathing, and <em>“No. No, don’t—”</em> followed by
                    a thin, muffled child’s voice repeating Wren’s name—and calling her <strong>Mommy</strong>.
                  </p>
                  <p>
                    June was seventeen when her car was pulled from the Bellweather river. For over a
                    decade, she has been a photograph on a flyer and a half-used bottle of shampoo in a
                    locked bedroom. That same morning, respected Judge Arthur Alden—the benefactor who
                    stood beside Wren’s family through every search—is found dead in his home. And the man
                    sitting in chains at the Morrow County jail, confessing to the murder and asking for
                    Wren by name, is <strong>Elias Thorne</strong>.
                  </p>
                </div>

                <figure className="editorial-frame editorial-landscape">
                  <img
                    src="assets/story-bellweather-river.jpg"
                    alt="Misty dawn over the Bellweather river, rusted flood gauge, and shuttered brick glove mill"
                    loading="lazy"
                  />
                  <figcaption>
                    <span>BELLWEATHER</span> — Past the shuttered glove mill and the flood gauge nobody trusts.
                  </figcaption>
                </figure>
              </div>

              <div className="story-right">
                <figure className="editorial-frame editorial-portrait">
                  <img
                    src="assets/story-moth-necklace.jpg"
                    alt="Antique silver moth pendant with a bent wing beside a glowing smartphone voicemail waveform on a rain-streaked windowsill"
                    loading="lazy"
                  />
                  <figcaption>
                    <span>THE MOTH</span> — Found twelve years ago in the glove compartment of Elias’s truck.
                  </figcaption>
                </figure>

                <div className="story-prose story-right-note">
                  <p>
                    Twelve years ago, Wren found June’s tiny silver moth necklace—one wing bent where
                    she’d caught it in a door—inside Elias’s glove compartment, and walked away in the
                    pouring rain. Now Elias refuses to speak to detectives, insisting June was alive inside
                    Arthur’s rear wing alongside an eleven-year-old girl named Iris.
                  </p>
                  <div className="story-quote-wrap">
                    <Blockquote cite="Chapter 02 · Someone Gave Her My Name">
                      “She said Iris was eleven and she couldn’t be there for another birthday.”
                    </Blockquote>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= THREE PILLARS ICON STRIP ================= */}
        <section className="pillars-section" aria-label="Core Story Pillars">
          <div className="container">
            <div className="pillars-grid">
              <article className="pillar-item">
                <div className="pillar-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M8 24h4l3-9 5 18 5-22 5 24 4-11h6" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="24" cy="24" r="20" strokeOpacity="0.35" />
                  </svg>
                </div>
                <h3>One Impossible Call</h3>
                <p>Two seconds of static, a sister’s breath, and a child’s whisper.</p>
              </article>

              <article className="pillar-item">
                <div className="pillar-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="11" y="21" width="26" height="19" rx="2" />
                    <path d="M17 21v-5a7 7 0 0 1 14 0v5" />
                    <circle cx="24" cy="30" r="2.5" />
                    <path d="M24 32.5V36" strokeLinecap="round" />
                  </svg>
                </div>
                <h3>Behind the Deadbolt</h3>
                <p>A rear wing in the house of the town’s most trusted judge.</p>
              </article>

              <article className="pillar-item">
                <div className="pillar-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M24 14c-4-7-15-6-16 2-1 7 6 11 11 10 2 5 5 8 5 8s3-3 5-8c5 1 12-3 11-10-1-8-12-9-16-2z" strokeLinejoin="round" />
                    <path d="M24 14v18" strokeLinecap="round" />
                    <path d="M10 19l6 3" strokeLinecap="round" strokeOpacity="0.6" />
                  </svg>
                </div>
                <h3>A Bent Silver Wing</h3>
                <p>Twelve years of betrayal, coercive control, and unyielding love.</p>
              </article>
            </div>
          </div>
        </section>

        {/* ================= INTERACTIVE VOICEMAIL PLAYER ================= */}
        <section className="voicemail-section" id="voicemail">
          <div className="container">
            <Card padding={6} elevation="high">
              <div className="vm-header">
                <div>
                  <Badge variant="red" label="UNKNOWN NUMBER · SAVED VOICEMAIL" />
                  <h2 className="vm-title">Chapter 01: The Courthouse Voicemail</h2>
                </div>
                <div className="vm-meta">
                  <span>DURATION 00:10</span>
                  <span>ARCHIVE #01-VALE</span>
                </div>
              </div>

              <audio
                ref={audioRef}
                preload="auto"
                onPlay={() => {
                  setVmPlaying(true);
                  if (rafRef.current) cancelAnimationFrame(rafRef.current);
                  rafRef.current = requestAnimationFrame(syncVoicemailFrame);
                }}
                onPause={() => {
                  setVmPlaying(false);
                  if (rafRef.current) cancelAnimationFrame(rafRef.current);
                }}
                onEnded={() => {
                  setVmPlaying(false);
                  setVmEnded(true);
                  setVmTime(vmDuration);
                  setVmShowCta(true);
                  if (rafRef.current) cancelAnimationFrame(rafRef.current);
                }}
              >
                <source src="assets/voicemail.m4a" type="audio/mp4" />
                <source src="assets/voicemail.wav" type="audio/wav" />
              </audio>

              <div className="vm-player">
                <Button
                  variant="primary"
                  size="lg"
                  label={vmPlaying ? 'Pause' : 'Play'}
                  onClick={toggleVoicemail}
                />

                <div className="vm-wave-wrap">
                  <div className="vm-waveform" aria-hidden="true">
                    {WAVEFORM_BARS.map((h, i) => (
                      <span
                        key={i}
                        className={`vm-bar${i <= activeBarCount ? ' active' : ''}`}
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                  <div className="vm-progress-bar">
                    <div
                      className="vm-progress-fill"
                      style={{ width: `${(vmEnded ? 1 : vmProgress) * 100}%` }}
                    />
                  </div>
                </div>

                <span className="vm-timer">
                  {formatSecs(vmEnded ? vmDuration : vmTime)} / {formatSecs(Math.round(vmDuration))}
                </span>
              </div>

              <div className="vm-transcript">
                <p className="vm-beat">
                  {vmEnded ? (
                    <>
                      The message ends.{' '}
                      <em>“I played it again. Then again. On the fourth time, the tap was still running.”</em>
                    </>
                  ) : vmTime === 0 && !vmPlaying ? (
                    'Press Play to hear the exact voicemail from Chapter 01.'
                  ) : (
                    currentBeat
                  )}
                </p>
              </div>

              {vmShowCta && (
                <div className="vm-cta-bar">
                  <span className="vm-cta-prompt">What happened behind that door?</span>
                  <div className="vm-cta-actions">
                    <Button variant="primary" label="Read Chapter 01" onClick={() => setExcerptOpen(true)} />
                    <Button variant="secondary" label="Get the Book Now" onClick={() => setOrderOpen(true)} />
                  </div>
                </div>
              )}
            </Card>
          </div>
        </section>

        {/* ================= FEATURED BOOK SHOWCASE ================= */}
        <section className="book-showcase" id="book">
          <div className="book-showcase-bg">
            <img src="assets/hero-mist-river.jpg" alt="" aria-hidden="true" loading="lazy" />
            <div className="book-showcase-overlay" />
          </div>

          <div className="container book-grid">
            <div className="book-visual">
              <div className="book-3d-stage">
                <div className="book-3d">
                  <div className="book-spine">
                    <span>WHAT WE BURIED ALIVE</span>
                    <span>ZAAN</span>
                  </div>
                  <div className="book-cover-face">
                    <img src="assets/cover.png" alt="Book cover of What We Buried Alive by Fabian Zaan" />
                    <div className="book-sheen" />
                  </div>
                  <div className="book-pages" />
                </div>
                <div className="book-shadow" />
              </div>
            </div>

            <div className="book-details">
              <div className="section-eyebrow">
                <span>THE NOVEL</span>
                <span className="rule" />
              </div>

              <h2 className="book-title">
                WHAT WE<br />
                BURIED ALIVE
              </h2>

              <p className="book-kicker">
                EVERY FAMILY HAS A STORY THEY TELL TO SURVIVE. THIS ONE HAS TEETH.
              </p>

              <p className="book-blurb">
                Across 29 relentless chapters, <em>What We Buried Alive</em> unravels the silence
                between two sisters, a small town built on polite complicity, and the monstrous cost of
                a debt called kindness. When Wren steps into a locked consultation room with the man who
                broke her heart—and the girl who carries her name—she has hours to uncover what really
                happened twelve years ago before the people still watching close the door for good.
              </p>

              <div className="book-specs">
                <div className="spec-pill">
                  <span className="spec-label">Editions</span>
                  <span className="spec-value">Amazon · Kindle · Gumroad</span>
                </div>
                <div className="spec-pill">
                  <span className="spec-label">Length</span>
                  <span className="spec-value">29 Chapters · 261 Pages</span>
                </div>
                <div className="spec-pill">
                  <span className="spec-label">Genre</span>
                  <span className="spec-value">Psychological Thriller</span>
                </div>
              </div>

              <div className="book-actions">
                <Button variant="primary" size="lg" label="Get the Book" onClick={() => setOrderOpen(true)} />
                <Button variant="secondary" size="lg" label="Read Opening Chapter" onClick={() => setExcerptOpen(true)} />
              </div>

              <div className="store-links-row" aria-label="Direct Storefront Links">
                <span className="store-links-label">AVAILABLE NOW:</span>
                {STORE_LINKS.map((store) => (
                  <Button
                    key={store.id}
                    variant="secondary"
                    size="sm"
                    label={store.shortLabel}
                    href={store.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                ))}
              </div>

              <p className="content-note">
                <strong>Reader Note:</strong> Contains themes of captivity, coercive control, family
                trauma, and survival.
              </p>
            </div>
          </div>
        </section>

        {/* ================= CHARACTERS & QUOTES ================= */}
        <section className="dossier-section" id="characters">
          <div className="container">
            <div className="section-eyebrow">
              <span>DRAMATIS PERSONAE · BELLWEATHER</span>
              <span className="rule" />
            </div>

            <h2 className="section-heading">FACES IN THE FOG</h2>

            <div className="character-grid">
              {CHARACTERS.map((char) => (
                <Card key={char.name} padding={5}>
                  <span className="char-index">{char.index}</span>
                  <h3 className="char-name">{char.name}</h3>
                  <p className="char-bio">{char.bio}</p>
                </Card>
              ))}
            </div>

            <div id="excerpts">
              <Card padding={6} elevation="med">
                <div className="quotes-header">
                  <span className="eyebrow-text">FROM THE PAGES OF WHAT WE BURIED ALIVE</span>
                  <div className="quote-controls">
                    <Button
                      variant="secondary"
                      size="sm"
                      label="←"
                      onClick={() => setQuoteIdx((i) => (i - 1 + QUOTES.length) % QUOTES.length)}
                    />
                    <span className="quote-counter">
                      0{quoteIdx + 1} / 0{QUOTES.length}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      label="→"
                      onClick={() => setQuoteIdx((i) => (i + 1) % QUOTES.length)}
                    />
                  </div>
                </div>

                <Divider variant="subtle" />

                <div style={{ marginTop: 20 }}>
                  <Blockquote cite={currentQuote.cite}>
                    <span className="featured-quote-text">{currentQuote.text}</span>
                  </Blockquote>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* ================= READER REVIEWS (ASTRYX FORM + PRIVATE SERVER) ================= */}
        <section className="review-section" id="reviews">
          <div className="container review-grid">
            <div className="review-intro">
              <div className="section-eyebrow">
                <span>READER REVIEWS &amp; REFLECTIONS</span>
                <span className="rule" />
              </div>
              <h2 className="section-heading">
                FINISHED THE BOOK?<br />
                WRITE TO THE AUTHOR.
              </h2>
              <p className="review-desc">
                Every review, reaction, and late-night theory matters. Share your thoughts on{' '}
                <em>What We Buried Alive</em>—whether it’s a quick star rating, your favorite moment,
                or a note for Fabian Zaan—and send it privately straight to the author’s inbox.
              </p>
              <Badge variant="neutral" label="DIRECT & PRIVATE AUTHOR DELIVERY" />
            </div>

            <Card padding={6} elevation="high">
              <form onSubmit={handleReviewSubmit} noValidate>
                <div className="review-card-top">
                  <span className="eyebrow-text">COMPOSE YOUR REVIEW</span>
                  <div className="star-rating" role="radiogroup" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className={`star-btn${star <= rating ? ' active' : ''}`}
                        aria-label={`${star} star${star === 1 ? '' : 's'}`}
                        onClick={() => setRating(star)}
                      >
                        ★
                      </button>
                    ))}
                    <span className="rating-label">
                      {rating} / 5 {rating === 1 ? 'Star' : 'Stars'}
                    </span>
                  </div>
                </div>

                <Divider variant="subtle" />

                <div className="review-form-stack" style={{ marginTop: 20 }}>
                  <div className="review-fields-row">
                    <TextInput
                      label="Your Name"
                      placeholder="e.g. Sarah M."
                      value={reviewerName}
                      onChange={(val) => setReviewerName(val)}
                      isRequired
                    />
                    <Selector
                      label="Edition Read"
                      options={EDITION_OPTIONS}
                      value={reviewEdition}
                      onChange={(val) => {
                        if (val) setReviewEdition(val);
                      }}
                    />
                  </div>

                  <TextArea
                    label="Your Review"
                    rows={4}
                    placeholder="What stayed with you after the final page?"
                    value={reviewMessage}
                    onChange={(val) => setReviewMessage(val)}
                    isRequired
                  />

                  <div>
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      label={reviewSending ? 'Sending...' : 'Send Review to Author'}
                      isLoading={reviewSending}
                    />
                  </div>

                  {reviewStatus && (
                    <Banner status={reviewStatus.status} title={reviewStatus.title} />
                  )}
                </div>
              </form>
            </Card>
          </div>
        </section>

        {/* ================= READER FAQ & THRILLER GUIDE ================= */}
        <section className="faq-section" id="faq">
          <div className="container">
            <div className="section-eyebrow">
              <span>ABOUT THIS PSYCHOLOGICAL THRILLER</span>
              <span className="rule" />
            </div>

            <h2 className="section-heading">FREQUENTLY ASKED QUESTIONS</h2>

            <Card padding={6} elevation="med">
              <CollapsibleGroup type="single" defaultValue="faq-0" hasDividers density="spacious">
                {FAQ_ITEMS.map((item) => (
                  <Collapsible
                    key={item.id}
                    value={item.id}
                    trigger={<span className="faq-question">{item.question}</span>}
                  >
                    <p className="faq-answer">{item.answer}</p>
                  </Collapsible>
                ))}
              </CollapsibleGroup>

              <div className="faq-cta-strip">
                <span className="faq-cta-copy">
                  Ready to uncover what happened in Bellweather?
                </span>
                <div className="faq-cta-buttons">
                  <Button variant="primary" label="Get the Book" onClick={() => setOrderOpen(true)} />
                  <Button variant="secondary" label="Read Chapter 01 Free" onClick={() => setExcerptOpen(true)} />
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* ================= STAY IN TOUCH BANNER ================= */}
        <section className="newsletter-section" id="stay-in-touch">
          <div className="newsletter-bg">
            <img
              src="assets/newsletter-ribbon.jpg"
              alt="A cobalt blue ribbon tied around a wet bare winter branch above a dark misty river"
              loading="lazy"
            />
            <div className="newsletter-overlay" />
          </div>

          <div className="newsletter-monogram" aria-hidden="true">Z</div>

          <div className="container newsletter-inner">
            <div className="newsletter-content">
              <span className="eyebrow-text">READER DISPATCHES &amp; RELEASE ALERTS</span>
              <h2 className="newsletter-title">
                STAY<br />
                IN TOUCH
              </h2>
              <p className="newsletter-copy">
                Join Fabian Zaan’s reader list for hardcover launch announcements, reading group
                discussion guides, and early chapters from the next novel.
              </p>

              <form className="subscribe-form" onSubmit={handleSubscribe} noValidate>
                <div className="subscribe-input-wrap">
                  <TextInput
                    type="email"
                    label="Email address"
                    isLabelHidden
                    placeholder="Enter your email address"
                    value={subEmail}
                    onChange={(val) => setSubEmail(val)}
                  />
                </div>
                <Button type="submit" variant="primary" size="lg" label="Subscribe" />
              </form>

              {subStatus && (
                <Banner status={subStatus.status} title={subStatus.title} />
              )}
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER (REAL BOOK LINKS ONLY) ================= */}
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-col footer-about">
            <h4>ABOUT</h4>
            <p>
              <strong>Fabian Zaan</strong> writes dark, character-driven psychological thrillers about
              memory, coercive control, and the truths families bury to survive.
            </p>
          </div>

          <div className="footer-col footer-center">
            <a href="#home" className="brand-mark footer-brand" aria-label="Fabian Zaan">
              <span className="brand-monogram" aria-hidden="true">Z</span>
              <span className="brand-primary">FABIAN</span>
              <span className="brand-secondary">Z A A N</span>
            </a>

            <div className="footer-store-row" aria-label="Book Storefronts">
              {STORE_LINKS.map((store) => (
                <Button
                  key={store.id}
                  variant="secondary"
                  size="sm"
                  label={store.shortLabel}
                  href={store.url}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              ))}
            </div>
          </div>

          <div className="footer-col footer-links">
            <h4>QUICK LINKS</h4>
            <ul>
              <li><a href="#home">Home</a></li>
              <li><a href="#story">The Story</a></li>
              <li><a href="#book">The Book</a></li>
              <li>
                <button type="button" className="footer-link-btn" onClick={() => setExcerptOpen(true)}>
                  Chapter 01 Excerpt
                </button>
              </li>
              <li><a href="#characters">Characters</a></li>
              <li><a href="#reviews">Send a Review</a></li>
              <li><a href="#stay-in-touch">Stay In Touch</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 Fabian Zaan. All Rights Reserved.</p>
        </div>
      </footer>

      {/* ================= CHAPTER 01 READER DIALOG ================= */}
      <Dialog
        isOpen={excerptOpen}
        onOpenChange={setExcerptOpen}
        width={740}
        maxHeight="88dvh"
        purpose="info"
      >
        <Layout>
          <DialogHeader
            title="Chapter 01: Twelve Years, One Voicemail"
            subtitle="Sample Excerpt · What We Buried Alive by Fabian Zaan"
            onOpenChange={setExcerptOpen}
            endContent={
              <div style={{ display: 'flex', gap: 6 }}>
                <Button
                  variant="secondary"
                  size="sm"
                  label="A-"
                  onClick={() => setReaderFontRem((r) => Math.max(0.98, +(r - 0.1).toFixed(2)))}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  label="A+"
                  onClick={() => setReaderFontRem((r) => Math.min(1.6, +(r + 0.1).toFixed(2)))}
                />
              </div>
            }
          />
          <LayoutContent>
            <div className="reader-prose" style={{ fontSize: `${readerFontRem}rem` }}>
              {CHAPTER_01_PARAGRAPHS.map((item, idx) =>
                item.type === 'break' ? (
                  <div key={idx} style={{ margin: '24px 0' }}>
                    <Divider variant="subtle" />
                  </div>
                ) : (
                  <p key={idx} className={item.type === 'dropcap' ? 'reader-dropcap' : undefined}>
                    {item.text}
                  </p>
                )
              )}
            </div>
          </LayoutContent>
          <LayoutFooter hasDivider>
            <div className="reader-footer-bar">
              <span>
                Continue reading in <strong>What We Buried Alive</strong> (261 pages)
              </span>
              <Button
                variant="primary"
                label="Get the Full Book"
                onClick={() => {
                  setExcerptOpen(false);
                  setOrderOpen(true);
                }}
              />
            </div>
          </LayoutFooter>
        </Layout>
      </Dialog>

      {/* ================= GET THE BOOK STOREFRONT DIALOG ================= */}
      <Dialog
        isOpen={orderOpen}
        onOpenChange={setOrderOpen}
        width={540}
        maxHeight="85dvh"
        purpose="info"
      >
        <Layout>
          <DialogHeader
            title="What We Buried Alive"
            subtitle="Choose Your Storefront"
            onOpenChange={setOrderOpen}
          />
          <LayoutContent>
            <div className="store-modal-list">
              {STORE_LINKS.map((store) => (
                <ClickableCard
                  key={store.id}
                  label={store.name}
                  href={store.url}
                  target="_blank"
                  padding={4}
                  variant={store.featured ? 'blue' : 'default'}
                >
                  <div className="store-modal-card-row">
                    <div>
                      <strong>{store.name}</strong>
                      <span>{store.subtitle}</span>
                    </div>
                    <Badge variant={store.featured ? 'info' : 'neutral'} label={store.cta} />
                  </div>
                </ClickableCard>
              ))}
            </div>
          </LayoutContent>
          <LayoutFooter hasDivider>
            <div className="reader-footer-bar">
              <span>All storefronts open in a new tab.</span>
              <Button variant="secondary" label="Close" onClick={() => setOrderOpen(false)} />
            </div>
          </LayoutFooter>
        </Layout>
      </Dialog>
    </>
  );
}
