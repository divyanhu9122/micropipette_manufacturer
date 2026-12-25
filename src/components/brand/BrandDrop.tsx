import styles from "./BrandDrop.module.css";

const FINGERS = [
  { cx: 250, cy: 384, rx: 45, ry: 30, turn: 10 },
  { cx: 260, cy: 334, rx: 52, ry: 34, turn: 15 },
  { cx: 274, cy: 278, rx: 56, ry: 36, turn: 18 },
  { cx: 285, cy: 219, rx: 51, ry: 36, turn: 24 },
];

/**
 * The hand, pipette, drop and rings from the logo, redrawn as clean shapes.
 * Colours come from --drop-line (lines) and --drop-ground (the page behind).
 */
export default function BrandDrop({
  motion,
  className = "",
}: {
  motion: "once" | "loop";
  className?: string;
}) {
  return (
    <svg
      className={`${styles.drop} ${styles[motion]} ${className}`}
      viewBox="0 0 624 960"
      aria-hidden="true"
      focusable="false"
    >
      <g className={styles.ripples}>
        <ellipse cx="251" cy="856" rx="225" ry="78" />
        <ellipse cx="251" cy="856" rx="225" ry="78" />
      </g>
      <g className={styles.solid}>
        <path
          className={`${styles.ring} ${styles.ringOuter}`}
          d="M150 790C80 797 27 825 27 856C27 903 120 937 251 937C385 937 477 903 477 856C477 823 430 798 362 790C410 803 440 825 440 850C440 890 360 916 251 916C140 916 61 890 61 850C61 825 95 803 150 790Z"
        />
        <path
          className={`${styles.ring} ${styles.ringMiddle}`}
          d="M181 812C148 817 127 830 127 847C127 872 180 888 252 888C325 888 377 872 377 847C377 830 355 817 322 812C345 820 357 832 357 845C357 864 315 876 252 876C190 876 146 864 146 845C146 832 160 819 181 812Z"
        />
        <path
          className={styles.ring}
          d="M223 824C203 827 192 832 192 840C192 851 218 857 250 857C283 857 309 851 309 840C309 832 298 826 273 824C285 828 291 833 291 838C291 844 273 848 250 848C226 848 208 844 208 838C208 833 214 828 223 824Z"
        />
      </g>
      <g className={styles.beads}>
        <circle cx="251" cy="838" r="9" />
        <circle cx="251" cy="838" r="12" />
        <circle cx="251" cy="838" r="8" />
        <circle cx="251" cy="838" r="11" />
        <circle cx="251" cy="838" r="7" />
      </g>
      <path
        className={styles.liquid}
        d="M252 730C258 750 272 760 272 778A21 21 0 0 1 230 778C230 760 246 750 252 730Z"
      />
      <g className={styles.device}>
        <g className={styles.pipette}>
          <path
            className={styles.solid}
            d="M331 140L357 148L352 206L325 198Z"
          />
          <path
            className={`${styles.solid} ${styles.press}`}
            d="M312 138Q308 118 323 111Q345 104 368 117Q385 129 395 151L345 145Z"
          />
          <path
            className={`${styles.line} ${styles.outline}`}
            d="M326 202L372 210M368 151L398 153L409 212M267 408L259 485L332 497L346 450"
          />
          <path
            className={styles.solid}
            d="M369 206L406 212L426 228Q416 264 420 300L427 343Q410 320 405 302L377 434L342 443L375 255ZM262 486L326 500L317 537L297 566C290 600 284 640 277 665L266 682L260 716Q254 720 250 713L249 695L254 672L253 655L266 590L267 555L260 525Z"
          />
          <path
            className={`${styles.line} ${styles.mark}`}
            d="M329 341L336 344M328 359L332 363M320 404L326 405M317 421L323 422"
          />
        </g>
        <path
          className={`${styles.solid} ${styles.cuff}`}
          d="M546 370L598 403L507 583L452 543Z"
        />
        <path
          className={`${styles.line} ${styles.drawn} ${styles.wrist}`}
          pathLength="1"
          d="M452 517C442 505 430 495 410 488C385 480 362 468 348 450"
        />
        <g className={styles.press}>
          <path
            className={`${styles.line} ${styles.drawn} ${styles.thumb}`}
            pathLength="1"
            d="M552 382C535 355 524 335 517 310C508 270 508 225 494 195C478 165 462 135 450 115C442 104 430 102 412 97C395 90 378 78 366 66C358 58 342 57 333 66C325 75 326 95 334 112"
          />
        </g>
        <g className={styles.fingers}>
          {FINGERS.map(({ turn, ...finger }) => (
            <ellipse
              key={turn}
              className={styles.drawn}
              pathLength="1"
              transform={`rotate(${turn} ${finger.cx} ${finger.cy})`}
              {...finger}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
