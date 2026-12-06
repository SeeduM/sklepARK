import { useState } from "react";
import styles from "./WelcomeBanner.module.css";

const BASE = import.meta.env.BASE_URL;
const SEDUM_DISCORD = "https://discord.com/users/349230032897441794";

function CopyNickBtn({ nick }) {
  const [copied, setCopied] = useState(false);
  const copy = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(nick).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <button type="button" className={styles.copyNick} onClick={copy}
      title={`Kopiuj nick: ${nick}`} aria-label={`Kopiuj nick ${nick}`}>
      {copied ? (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
    </button>
  );
}

export default function WelcomeBanner() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={styles.banner}>
      <div className={styles.orb1} aria-hidden="true" />
      <div className={styles.orb2} aria-hidden="true" />
      <div className={styles.inner}>
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          MROCZNE SOWY · Mroczne ZakamARKi
        </div>
        <h2 className={styles.title}>
          Witaj w sklepie{" "}
          <span className={styles.titleAccent}>Mrocznych Sów</span>
        </h2>

        {!collapsed && (
          <div className={styles.collapsible}>
            <p className={styles.text}>
              Grasz na <strong>Mrocznych ZakamARKach</strong> i potrzebujesz
              przewagi? Trafiłeś we właściwe miejsce. Oferujemy wyselekcjonowane
              dino z mutowanymi statami, sprzęt Ascendant i blueprinty — wszystko
              hodowane i zdobywane przez tribe <strong>MROCZNE SOWY</strong>.
            </p>
            <p className={`${styles.text} ${styles.text2}`}>
              Kliknij kartę produktu, skopiuj zamówienie i wyślij prv na Discord do:
            </p>
            <div className={styles.contacts}>
              <div className={styles.contact}>
                <img
                  src={`${BASE}images/beerus.webp`}
                  alt="Avatar Beerus"
                  className={styles.avatar}
                />
                <div className={styles.contactInfo}>
                  <span className={styles.role}>Główna mutatorka</span>
                  <span className={styles.nameRow}>
                    <span className={styles.name}>@Beerus</span>
                    <CopyNickBtn nick="Beerus" />
                  </span>
                  <span className={styles.desc}>
                    Specjalistka od mutacji — hoduje dino z najlepszymi statami
                  </span>
                </div>
              </div>
              <div className={styles.divider} aria-hidden="true" />
              <div className={`${styles.contact} ${styles.contactGold}`}>
                <img
                  src={`${BASE}images/sedum.webp`}
                  alt="Avatar Sedum"
                  className={`${styles.avatar} ${styles.avatarGold}`}
                />
                <div className={styles.contactInfo}>
                  <span className={styles.role}>Handel &amp; Good Boy</span>
                  <span className={styles.nameRow}>
                    <a
                      href={SEDUM_DISCORD}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${styles.name} ${styles.nameGold} ${styles.nameLink}`}
                      title="Napisz prv na Discord"
                    >
                      @Sedum
                    </a>
                    <CopyNickBtn nick="Sedum" />
                  </span>
                  <span className={styles.desc}>
                    Obsługuje zamówienia, dostarcza towar i się nie gubi
                  </span>
                </div>
              </div>
            </div>
            <p className={styles.currency}>
              Waluta: <strong>d$</strong> — uczciwe ceny, terminowe dostawy.
            </p>
            <a
              href="https://mroczne-zakamarki.pl/kalkulator/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.calcLink}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="4" y="2" width="16" height="20" rx="2" />
                <line x1="8" y1="6" x2="16" y2="6" />
                <line x1="8" y1="10" x2="10" y2="10" />
                <line x1="14" y1="10" x2="16" y2="10" />
                <line x1="8" y1="14" x2="10" y2="14" />
                <line x1="14" y1="14" x2="16" y2="14" />
                <line x1="8" y1="18" x2="10" y2="18" />
                <line x1="14" y1="18" x2="16" y2="18" />
              </svg>
              Link do KALKULATORA
            </a>
          </div>
        )}

        <button
          type="button"
          className={styles.toggle}
          onClick={() => setCollapsed(c => !c)}
          aria-expanded={!collapsed}
        >
          {collapsed ? "Rozwiń" : "Zwiń"}
          <svg
            className={`${styles.toggleArrow} ${collapsed ? styles.toggleArrowDown : ""}`}
            width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
      </div>
    </div>
  );
}
