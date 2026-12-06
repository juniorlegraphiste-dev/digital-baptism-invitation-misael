import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type TouchEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Menu,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

const EVENT_ADDRESS =
  "Église Saint-Christophe de Tourcoing, Parvis Saint-Christophe (Place de la République), 59200 Tourcoing, France";
// Tourcoing observes CET (UTC+1) on 27 December 2026.
const EVENT_TIME = new Date("2026-12-27T11:00:00+01:00").getTime();

const NAV_ITEMS = [
  { label: "Accueil", id: "accueil" },
  { label: "Invitation", id: "invitation" },
  { label: "Galerie", id: "galerie" },
  { label: "Parole de Dieu", id: "parole" },
  { label: "Localisation", id: "localisation" },
];

const PHOTOS = Array.from({ length: 7 }, (_, index) => ({
  src: `/images/misael-marie-${index + 1}.${index === 0 || index === 4 ? "jpg" : "png"}`,
  alt: `Misaël-Marie, photographie ${index + 1}`,
}));

const transitionEase = [0.22, 0.61, 0.36, 1] as const;

type PhotoKind = "baby" | "church";

function FloralBranch({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 300 400"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M33 376C104 321 114 249 151 184c29-51 54-92 111-151" />
        <path d="M80 330C53 285 45 259 51 226c28 13 46 39 46 68" />
        <path d="M112 274c-6-46 4-72 27-95 17 30 17 59 0 88" />
        <path d="M139 216c-4-41 7-67 31-87 15 29 13 55-7 82" />
        <path d="M163 162c0-36 13-60 37-77 11 26 7 49-14 71" />
        <path d="M190 111c6-31 20-51 44-64 7 24 0 45-22 63" />
        <path d="M85 321c28 3 49 16 62 41-27 5-48-6-62-41Z" />
        <path d="M115 263c30-3 53 5 70 27-25 12-49 5-70-27Z" />
        <path d="M145 205c29-8 52-4 72 13-22 16-46 14-72-13Z" />
        <path d="M174 150c25-11 46-10 67 3-18 18-40 19-67-3Z" />
        <path d="M202 99c19-12 37-14 56-5-13 18-31 23-56 5Z" />
        <path d="M53 224c-10-16-12-31-5-48 15 9 21 24 17 43" />
        <path d="M49 176c-15-14-21-28-18-47 18 5 27 18 27 38" />
        <path d="M240 69c-3-16 1-28 13-39 9 13 9 26-1 40" />
        <path d="M34 376c-4-17-12-28-28-34" />
        <path d="M33 376c17-7 31-7 47 1" />
      </g>
      <g className="floral-blossoms" stroke="currentColor" strokeWidth="1.2">
        <path d="M37 127c-15-12-14-28 1-31 12-3 17 8 13 16 8-12 23-9 22 4-1 11-11 15-21 11 12 7 10 22-2 22-11 0-16-10-12-21-7 13-22 12-23 0-1-11 9-17 22-13Z" />
        <circle cx="52" cy="130" r="5" />
        <path d="M246 21c-11-9-10-20 1-22 9-2 13 6 9 12 6-9 17-6 16 3-1 8-8 11-16 8 9 5 7 16-2 16-8 0-12-7-9-15-5 10-16 9-17 0-1-8 6-12 18-9Z" />
        <circle cx="256" cy="27" r="4" />
        <path d="M211 264c-10-8-9-18 1-20 8-1 11 6 8 11 6-8 16-6 15 3 0 7-7 10-14 7 8 4 6 14-2 14-7 0-10-7-8-13-5 9-15 8-16 0-1-7 6-11 16-8Z" />
        <circle cx="220" cy="269" r="3.5" />
      </g>
    </svg>
  );
}

function DoveMark() {
  return (
    <svg
      className="dove-mark"
      viewBox="0 0 100 74"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M13 54c15-3 23-12 29-27 4 11 12 18 24 21-1-10-6-19-16-27 17 4 29 12 37 27-8 0-14 2-19 8-8-3-14-3-22 0-10 4-21 4-33-2Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M41 27c9 3 16 9 21 18M27 49c8 1 15-1 21-7M68 48l11-2M25 57l-7 6"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <circle cx="77" cy="38" r="1.2" fill="currentColor" />
    </svg>
  );
}

function PhotoFallback({
  kind,
  hero = false,
}: {
  kind: PhotoKind;
  hero?: boolean;
}) {
  const label = kind === "church" ? "Église Saint-Christophe" : "Misaël-Marie";
  return (
    <div
      className={`photo-fallback photo-fallback--${kind}${hero ? " photo-fallback--hero" : ""}`}
      role="img"
      aria-label={`Photographie de ${label} à ajouter`}
    >
      <div className="fallback-halo" />
      <FloralBranch className="fallback-flower" />
      <div className="fallback-caption">
        <span className="fallback-kicker">
          {kind === "church" ? "LE LIEU DE LA CÉLÉBRATION" : "UN JOUR PRÉCIEUX"}
        </span>
        <span className="fallback-title">{label}</span>
        <span className="fallback-note">Photographie à ajouter</span>
      </div>
    </div>
  );
}

function PhotoSurface({
  src,
  alt,
  kind = "baby",
  className = "",
  eager = false,
  hero = false,
}: {
  src: string;
  alt: string;
  kind?: PhotoKind;
  className?: string;
  eager?: boolean;
  hero?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`photo-surface ${className}${loaded ? " is-loaded" : ""}`}>
      {(!loaded || failed) && <PhotoFallback kind={kind} hero={hero} />}
      {!failed && (
        <img
          className={`photo-surface-image${loaded ? " is-visible" : ""}`}
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: reduceMotion ? 0 : 0.72,
        delay: reduceMotion ? 0 : delay,
        ease: transitionEase,
      }}
    >
      {children}
    </motion.div>
  );
}

function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("accueil");
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 32);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map(({ id }) =>
      document.getElementById(id),
    ).filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.15, 0.35, 0.6] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        document.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const goTo = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <header className={`site-nav${isScrolled ? " is-scrolled" : ""}`}>
      <a
        className="nav-brand"
        href="#ouverture"
        onClick={(event) => goTo(event, "ouverture")}
        aria-label="Baptême de Misaël-Marie, accueil"
      >
        <span className="nav-monogram">K</span>
        <span className="nav-brand-copy">
          <span>FAMILLE KOUAMÉ</span>
          <span>BAPTÊME DE MISAËL-MARIE</span>
        </span>
      </a>

      <nav className="desktop-nav" aria-label="Navigation principale">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={activeSection === item.id ? "is-active" : ""}
            aria-current={activeSection === item.id ? "location" : undefined}
            onClick={(event) => goTo(event, item.id)}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <button
        className="menu-toggle"
        type="button"
        aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? (
          <X size={21} strokeWidth={1.5} />
        ) : (
          <Menu size={22} strokeWidth={1.5} />
        )}
      </button>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            className="mobile-nav"
            aria-label="Navigation mobile"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{
              duration: reduceMotion ? 0 : 0.22,
              ease: transitionEase,
            }}
          >
            {NAV_ITEMS.map((item, index) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSection === item.id ? "is-active" : ""}
                aria-current={
                  activeSection === item.id ? "location" : undefined
                }
                onClick={(event) => goTo(event, item.id)}
              >
                <span className="mobile-nav-number">0{index + 1}</span>
                {item.label}
                <ArrowUpRight size={15} strokeWidth={1.4} />
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function CountdownSection() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const parisDate = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(now));
  const year = parisDate.find((part) => part.type === "year")?.value ?? "";
  const month = parisDate.find((part) => part.type === "month")?.value ?? "";
  const day = parisDate.find((part) => part.type === "day")?.value ?? "";
  const parisDay = `${year}-${month}-${day}`;
  const eventDay = "2026-12-27";
  const hasArrived = parisDay === eventDay;
  const hasPassed = !hasArrived && now >= EVENT_TIME;
  const secondsLeft = Math.max(0, Math.floor((EVENT_TIME - now) / 1000));
  const countdown = [
    { label: "Jours", value: Math.floor(secondsLeft / 86400) },
    { label: "Heures", value: Math.floor((secondsLeft % 86400) / 3600) },
    { label: "Minutes", value: Math.floor((secondsLeft % 3600) / 60) },
    { label: "Secondes", value: secondsLeft % 60 },
  ];

  return (
    <section className="countdown-section" aria-labelledby="countdown-title">
      <div className="countdown-inner">
        <Reveal className="countdown-heading">
          <p className="eyebrow">LE TEMPS D'UNE GRÂCE</p>
          <h2 id="countdown-title">
            Un jour à attendre, un souvenir à garder.
          </h2>
          <p className="section-intro">
            Le compte à rebours est lancé pour cette belle journée de foi et de
            joie.
          </p>
        </Reveal>

        {hasArrived ? (
          <Reveal className="countdown-message" delay={0.1}>
            <span className="countdown-ornament" aria-hidden="true">
              ✦
            </span>
            <p>Ce jour béni est arrivé.</p>
          </Reveal>
        ) : hasPassed ? (
          <Reveal className="countdown-message" delay={0.1}>
            <span className="countdown-ornament" aria-hidden="true">
              ✦
            </span>
            <p>Cette belle journée de grâce a eu lieu.</p>
            <span className="countdown-past-note">
              Merci d'avoir partagé cette invitation.
            </span>
          </Reveal>
        ) : (
          <Reveal className="countdown-clock" delay={0.1}>
            {countdown.map((unit, index) => (
              <div className="countdown-unit" key={unit.label}>
                <span
                  className="countdown-value"
                  aria-label={`${unit.value} ${unit.label}`}
                >
                  {String(unit.value).padStart(2, "0")}
                </span>
                <span className="countdown-label">{unit.label}</span>
                {index < countdown.length - 1 && (
                  <span className="countdown-separator" aria-hidden="true">
                    :
                  </span>
                )}
              </div>
            ))}
          </Reveal>
        )}
        <p className="countdown-date">
          DIMANCHE 27 DÉCEMBRE 2026 <span>·</span> 11 H
        </p>
      </div>
    </section>
  );
}

function Gallery({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <section
      className="gallery-section section-pad"
      id="galerie"
      aria-labelledby="gallery-title"
    >
      <div className="section-container">
        <Reveal className="gallery-heading">
          <p className="eyebrow">MISAËL-MARIE, EN IMAGES</p>
          <h2 id="gallery-title">Quelques instants précieux</h2>
          <p className="section-intro">
            Des souvenirs de famille à garder tout près du cœur.
          </p>
        </Reveal>

        <div className="gallery-grid">
          {PHOTOS.map((photo, index) => (
            <motion.button
              className={`gallery-item gallery-item-${index + 1}`}
              key={photo.src}
              type="button"
              onClick={() => onOpen(index)}
              aria-label={`Ouvrir la photographie ${index + 1} de Misaël-Marie`}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.28, ease: transitionEase }}
            >
              <PhotoSurface
                src={photo.src}
                alt={photo.alt}
                className="gallery-photo"
              />
              <span className="gallery-photo-number">0{index + 1}</span>
              <span className="gallery-open-label">
                Agrandir <ArrowUpRight size={14} strokeWidth={1.5} />
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

function GalleryLightbox({
  activeIndex,
  onClose,
  onChange,
}: {
  activeIndex: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
}) {
  const touchStart = useRef<number | null>(null);
  const activePhoto = activeIndex === null ? null : PHOTOS[activeIndex];

  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>(".lightbox-close")?.focus();
    });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight")
        onChange((activeIndex + 1) % PHOTOS.length);
      if (event.key === "ArrowLeft")
        onChange((activeIndex - 1 + PHOTOS.length) % PHOTOS.length);
      if (event.key === "Tab") {
        const dialog = document.querySelector<HTMLElement>(".lightbox-content");
        const controls = dialog?.querySelectorAll<HTMLElement>(
          "button:not(:disabled)",
        );
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, onChange, onClose]);

  useEffect(() => {
    if (activeIndex === null) return;
    [
      activeIndex,
      (activeIndex + 1) % PHOTOS.length,
      (activeIndex - 1 + PHOTOS.length) % PHOTOS.length,
    ].forEach((index) => {
      const image = new Image();
      image.src = PHOTOS[index].src;
    });
  }, [activeIndex]);

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStart.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(distance) > 48 && activeIndex !== null) {
      onChange(
        (activeIndex + (distance < 0 ? 1 : -1) + PHOTOS.length) % PHOTOS.length,
      );
    }
    touchStart.current = null;
  };

  return (
    <AnimatePresence>
      {activePhoto && activeIndex !== null && (
        <motion.div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Galerie de photographies de Misaël-Marie"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
        >
          <motion.div
            className="lightbox-content"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.32, ease: transitionEase }}
            onClick={(event) => event.stopPropagation()}
            onTouchStart={(event) => {
              touchStart.current = event.touches[0].clientX;
            }}
            onTouchEnd={handleTouchEnd}
          >
            <div className="lightbox-topline">
              <span className="lightbox-title">
                Misaël-Marie <span>·</span> Souvenir{" "}
                {String(activeIndex + 1).padStart(2, "0")}
              </span>
              <button
                className="lightbox-control lightbox-close"
                type="button"
                onClick={onClose}
                aria-label="Fermer la galerie"
              >
                <X size={21} strokeWidth={1.5} />
              </button>
            </div>

            <div className="lightbox-stage">
              <button
                className="lightbox-control lightbox-arrow lightbox-previous"
                type="button"
                aria-label="Photographie précédente"
                onClick={() =>
                  onChange((activeIndex - 1 + PHOTOS.length) % PHOTOS.length)
                }
              >
                <ChevronLeft size={24} strokeWidth={1.35} />
              </button>
              <PhotoSurface
                key={activePhoto.src}
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="lightbox-photo"
                eager
              />
              <button
                className="lightbox-control lightbox-arrow lightbox-next"
                type="button"
                aria-label="Photographie suivante"
                onClick={() => onChange((activeIndex + 1) % PHOTOS.length)}
              >
                <ChevronRight size={24} strokeWidth={1.35} />
              </button>
            </div>

            <div className="lightbox-footer">
              <span>{String(activeIndex + 1).padStart(2, "0")}</span>
              <div
                className="lightbox-progress"
                role="progressbar"
                aria-label="Progression dans la galerie"
                aria-valuemin={1}
                aria-valuemax={PHOTOS.length}
                aria-valuenow={activeIndex + 1}
              >
                <span
                  style={{
                    width: `${((activeIndex + 1) / PHOTOS.length) * 100}%`,
                  }}
                />
              </div>
              <span>{String(PHOTOS.length).padStart(2, "0")}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MusicSection() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.72);
  const [unavailable, setUnavailable] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;
    audio.preload = "auto";

    let cancelled = false;

    const tryAutoplay = async () => {
      if (!audio.paused) return;

      try {
        await audio.play();
        if (!cancelled) setAutoplayBlocked(false);
      } catch {
        if (!cancelled) setAutoplayBlocked(true);
      }
    };

    const resumeOnInteraction = (event: Event) => {
      const target = event.target;

      // Le bouton Lecture possède déjà sa propre commande.
      if (target instanceof Element && target.closest(".music-play-button")) {
        return;
      }

      void tryAutoplay();
    };

    // Première tentative dès l'ouverture de la page.
    void tryAutoplay();

    // Nouvelle tentative au premier clic ou toucher de l'invité.
    window.addEventListener("pointerdown", resumeOnInteraction);
    window.addEventListener("keydown", resumeOnInteraction);

    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", resumeOnInteraction);
      window.removeEventListener("keydown", resumeOnInteraction);
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio || unavailable) return;

    if (audio.paused) {
      try {
        await audio.play();
        setAutoplayBlocked(false);
      } catch {
        setAutoplayBlocked(true);
        setIsPlaying(false);
      }
    } else {
      audio.pause();
    }
  };

  return (
    <section
      className="music-section section-pad"
      id="musique"
      aria-labelledby="music-title"
    >
      <audio
        className="sr-only"
        ref={audioRef}
        src="/audio/musique-bapteme.mp3"
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => setUnavailable(true)}
      />

      <div className="music-inner section-container">
        <Reveal className="music-copy">
          <p className="eyebrow">UN AIR DE DOUCEUR</p>
          <h2 id="music-title">Une musique pour accompagner ce jour.</h2>
          <p className="section-intro">
            Prenez un instant, et laissez cette mélodie vous envelopper.
          </p>
        </Reveal>

        <Reveal
          className={`music-player${isPlaying ? " is-playing" : ""}`}
          delay={0.12}
        >
          <button
            className="music-play-button"
            type="button"
            onClick={togglePlayback}
            disabled={unavailable}
            aria-label={
              isPlaying ? "Mettre la musique en pause" : "Écouter la musique"
            }
          >
            {isPlaying ? (
              <Pause size={19} fill="currentColor" />
            ) : (
              <Play size={19} fill="currentColor" />
            )}
          </button>

          <div className="music-track-info" aria-live="polite">
            <span className="music-track-title">Musique du baptême</span>

            <span className="music-status">
              {unavailable
                ? "Le fichier audio sera bientôt disponible."
                : isPlaying
                  ? "Lecture en cours"
                  : autoplayBlocked
                    ? "Touchez l'écran pour écouter"
                    : "Préparation de la musique..."}
            </span>
          </div>

          <div className="music-wave" aria-hidden="true">
            {Array.from({ length: 13 }, (_, index) => (
              <span key={index} />
            ))}
          </div>

          <label className="music-volume" aria-label="Volume de la musique">
            {volume === 0 ? (
              <VolumeX size={18} strokeWidth={1.5} />
            ) : (
              <Volume2 size={18} strokeWidth={1.5} />
            )}

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              aria-label="Régler le volume"
              disabled={unavailable}
              onChange={(event) => setVolume(Number(event.target.value))}
            />
          </label>
        </Reveal>
      </div>
    </section>
  );
}

function LocationSection() {
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(EVENT_ADDRESS)}`;
  const mapUrl = `https://maps.google.com/maps?hl=fr&q=${encodeURIComponent(EVENT_ADDRESS)}&z=15&output=embed`;

  return (
    <section
      className="location-section section-pad"
      id="localisation"
      aria-labelledby="location-title"
    >
      <div className="section-container">
        <Reveal className="location-heading">
          <p className="eyebrow">LE LIEU DE LA CÉLÉBRATION</p>
          <h2 id="location-title">Nous nous retrouverons à l'église.</h2>
          <p className="section-intro">
            Un lieu de foi et de joie, au cœur de Tourcoing.
          </p>
        </Reveal>

        <div className="location-layout">
          <Reveal className="location-photo-wrap">
            <PhotoSurface
              src="/images/eglise-saint-christophe.png"
              alt="Église Saint-Christophe de Tourcoing"
              kind="church"
              className="location-photo"
            />
            <span className="location-photo-caption">
              TOURCOING <span>·</span> FRANCE
            </span>
          </Reveal>

          <Reveal className="location-details" delay={0.1}>
            <MapPin
              className="location-pin"
              size={22}
              strokeWidth={1.4}
              aria-hidden="true"
            />
            <h3>
              Église Saint-Christophe
              <br />
              de Tourcoing
            </h3>
            <p className="location-address">
              Parvis Saint-Christophe
              <br />
              (Place de la République)
              <br />
              59200 Tourcoing, France
            </p>
            <div className="location-event">
              <p>DIMANCHE 27 DÉCEMBRE 2026</p>
              <p>Messe de 11 h</p>
            </div>
            <a
              className="text-link directions-link"
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
            >
              Obtenir l'itinéraire <ArrowUpRight size={17} strokeWidth={1.5} />
            </a>
          </Reveal>
        </div>

        <Reveal className="map-wrap" delay={0.08}>
          <iframe
            src={mapUrl}
            title="Carte de l'église Saint-Christophe de Tourcoing"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  const reduceMotion = useReducedMotion();
  const [invitationOpened, setInvitationOpened] = useState(false);
  const [activePhoto, setActivePhoto] = useState<number | null>(null);
  const closeGallery = useCallback(() => setActivePhoto(null), []);

  const openInvitation = () => {
    setInvitationOpened(true);
    document.getElementById("accueil")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div className="site-shell">
      <Navigation />
      <main>
        <section
          id="ouverture"
          className={`invite-cover${invitationOpened ? " is-opened" : ""}`}
          aria-labelledby="cover-title"
        >
          <div className="cover-border" aria-hidden="true" />
          <FloralBranch className="cover-floral cover-floral-left" />
          <FloralBranch className="cover-floral cover-floral-right" />
          <motion.div
            className="cover-content"
            initial={reduceMotion ? false : { opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.9,
              ease: transitionEase,
            }}
          >
            <span className="cover-overline">
              VOUS ÊTES CHALEUREUSEMENT INVITÉS
            </span>
            <span className="cover-emblem" aria-hidden="true">
              <i />
              <span>✦</span>
              <i />
            </span>
            <h1 id="cover-title">Misaël-Marie</h1>
            <p className="cover-subtitle">au jour de son baptême</p>
            <p className="cover-family">La famille Kouamé</p>
            <button
              className="button-primary cover-button"
              type="button"
              onClick={openInvitation}
            >
              Ouvrir mon invitation <ArrowDown size={16} strokeWidth={1.5} />
            </button>
            <p className="cover-motto">
              Une lumière, une grâce, une bénédiction.
            </p>
          </motion.div>
          <span className="cover-corner-note">
            AVEC JOIE &amp; RECONNAISSANCE
          </span>
        </section>

        <section
          id="accueil"
          className="hero-section"
          aria-labelledby="hero-title"
        >
          <PhotoSurface
            src="/images/misael-marie-1.jpg"
            alt="Misaël-Marie, photographié par sa famille"
            className="hero-photo"
            eager
            hero
          />
          <div className="hero-wash" aria-hidden="true" />
          <FloralBranch className="hero-floral" />
          <motion.div
            className="hero-content section-container"
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.9,
              delay: reduceMotion ? 0 : 0.16,
              ease: transitionEase,
            }}
          >
            <p className="hero-eyebrow">
              UNE JOURNÉE DE GRÂCE ET DE BÉNÉDICTION
            </p>
            <p className="hero-family-name">LA FAMILLE KOUAMÉ</p>
            <p className="hero-invitation">
              a la joie de vous convier au baptême de leur fils
            </p>
            <h2 id="hero-title">Misaël-Marie</h2>
            <p className="hero-quote">
              « Une lumière, une grâce, une bénédiction. »
            </p>
            <p className="hero-date">DIMANCHE 27 DÉCEMBRE 2026</p>
            <a
              className="button-primary hero-button"
              href="#invitation"
              onClick={(event) => {
                event.preventDefault();
                document
                  .getElementById("invitation")
                  ?.scrollIntoView({
                    behavior: reduceMotion ? "auto" : "smooth",
                  });
              }}
            >
              Découvrir l'invitation <ArrowRight size={16} strokeWidth={1.5} />
            </a>
          </motion.div>
          <span className="hero-side-note">
            UNE LUMIÈRE, UNE GRÂCE, UNE BÉNÉDICTION
          </span>
          <a
            className="hero-scroll"
            href="#invitation"
            aria-label="Faire défiler vers l'invitation"
          >
            <span>FAIRE DÉFILER</span>
            <ArrowDown size={14} strokeWidth={1.4} />
          </a>
        </section>

        <section
          className="invitation-section section-pad"
          id="invitation"
          aria-labelledby="invitation-title"
        >
          <div
            className="invitation-ornament invitation-ornament-left"
            aria-hidden="true"
          >
            <FloralBranch />
          </div>
          <div
            className="invitation-ornament invitation-ornament-right"
            aria-hidden="true"
          >
            <FloralBranch />
          </div>
          <Reveal className="invitation-content">
            <p className="eyebrow">LE BONHEUR DE VOUS INVITER</p>
            <h2 id="invitation-title">Un moment précieux à partager</h2>
            <span className="fine-rule" aria-hidden="true">
              <i />
              <span>✦</span>
              <i />
            </span>
            <p className="invitation-copy">
              La famille Kouamé a la joie de vous convier au baptême de leur
              fils <strong>Misaël-Marie</strong> le{" "}
              <strong>dimanche 27 décembre 2026</strong>, au cours de la messe
              de 11 h, en{" "}
              <strong>l'église Saint-Christophe de Tourcoing</strong>. À l'issue
              de la célébration, nous aurons le plaisir de vous retrouver autour
              d'un verre de l'amitié. Nous serions très heureux de partager ce
              moment avec vous.
            </p>
            <p className="invitation-signature">Avec toute notre affection</p>
            <p className="invitation-family">LA FAMILLE KOUAMÉ</p>
          </Reveal>
        </section>

        <CountdownSection />

        <Gallery onOpen={setActivePhoto} />

        <section
          className="scripture-section section-pad"
          id="parole"
          aria-labelledby="scripture-title"
        >
          <div className="scripture-halo" aria-hidden="true" />
          <FloralBranch className="scripture-floral scripture-floral-left" />
          <FloralBranch className="scripture-floral scripture-floral-right" />
          <Reveal className="scripture-content">
            <DoveMark />
            <p className="eyebrow">LA PAROLE DE DIEU</p>
            <h2 id="scripture-title" className="scripture-verse">
              « Ananias, Azarias et Misaël, bénissez le Seigneur : À lui, haute
              gloire, louange éternelle ! »
            </h2>
            <p className="scripture-reference">DANIEL 3,88</p>
            <span className="fine-rule" aria-hidden="true">
              <i />
              <span>✦</span>
              <i />
            </span>
            <p className="scripture-blessing">
              Que le Seigneur accompagne Misaël-Marie tout au long de sa vie et
              le comble de sa grâce.
            </p>
          </Reveal>
        </section>

        <MusicSection />

        <LocationSection />

        <section
          className="together-section section-pad"
          aria-labelledby="together-title"
        >
          <FloralBranch className="together-floral" />
          <Reveal className="together-content">
            <span className="together-mark" aria-hidden="true">
              ✦
            </span>
            <p className="eyebrow">APRÈS LA CÉLÉBRATION</p>
            <h2 id="together-title">Prolongeons ce moment de joie.</h2>
            <p>
              À l'issue de la célébration, nous aurons le plaisir de vous
              retrouver autour d'un verre de l'amitié. Nous serions très heureux
              de prolonger ce moment de joie et de partage avec vous.
            </p>
          </Reveal>
        </section>

        <section
          className="finale-section section-pad"
          aria-labelledby="finale-title"
        >
          <div className="finale-layout section-container">
            <Reveal className="finale-copy">
              <p className="eyebrow">AVEC TOUTE NOTRE AFFECTION</p>
              <h2 id="finale-title">
                Un jour de foi,
                <br />
                d'amour et de joie.
              </h2>
              <p className="finale-message">
                Votre présence sera pour nous un précieux cadeau. Nous avons
                hâte de partager avec vous cette belle journée de foi, d'amour
                et de joie.
              </p>
              <p className="finale-handwritten">Avec toute notre affection,</p>
              <p className="finale-family">LA FAMILLE KOUAMÉ</p>
            </Reveal>
            <Reveal className="finale-photo-wrap" delay={0.14}>
              <PhotoSurface
                src="/images/misael-marie-7.png"
                alt="Misaël-Marie, un tendre souvenir de famille"
                className="finale-photo"
              />
              <span className="finale-photo-ornament" aria-hidden="true">
                ✦
              </span>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner section-container">
          <div className="footer-brand">
            <span className="footer-monogram">K</span>
            <div>
              <p className="footer-title">Baptême de Misaël-Marie</p>
              <p className="footer-date">Dimanche 27 décembre 2026</p>
            </div>
          </div>
          <p className="footer-love">Avec amour, la famille Kouamé.</p>
          <p className="footer-blessing">Que Dieu vous bénisse.</p>
        </div>
      </footer>

      <GalleryLightbox
        activeIndex={activePhoto}
        onClose={closeGallery}
        onChange={setActivePhoto}
      />
    </div>
  );
}

