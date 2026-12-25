import BrandDrop from "./BrandDrop";
import styles from "./BrandIntro.module.css";

const INTRO_ID = "brand-intro";

/* The name, one shape per letter, so the letters can arrive in turn. */
const LETTERS = [
  "M61 175V40H98L147 106L196 40H232V175H199V89L156 145Q148 152 140 145L95 89V175Z",
  "M270 40H305V175H270Z",
  "M484 40H384Q344 40 344 84V131Q344 175 384 175H484V146H392Q375 146 375 130V84Q375 67 392 67H484Z",
  "M516 175V40H616Q661 40 661 86Q661 130 630 132L665 175H629L590 133H549V175ZM549 106H610Q630 106 630 87Q630 67 610 67H549Z",
  "M728 40H811Q847 40 847 80V135Q847 175 811 175H728Q692 175 692 135V80Q692 40 728 40ZM738 67Q724 67 724 83V130Q724 146 738 146H802Q816 146 816 130V83Q816 67 802 67Z",
  "M881 175V40H984Q1023 40 1023 86Q1023 133 984 133H913V175ZM913 106H972Q990 106 990 90V83Q990 67 972 67H913Z",
  "M1052 40H1085V175H1052Z",
  "M1121 175V40H1224Q1263 40 1263 86Q1263 133 1224 133H1153V175ZM1153 106H1212Q1230 106 1230 90V83Q1230 67 1212 67H1153Z",
  "M1290 40H1419V67H1322V93H1407V119H1322V146H1420V175H1290Z",
  "M1443 40H1576V67H1526V175H1493V67H1443Z",
  "M1595 40H1728V67H1678V175H1645V67H1595Z",
  "M1751 40H1880V67H1783V93H1868V119H1783V146H1881V175H1751Z",
];

/*
 * Runs while the page is read, before anything is painted. The screen stays
 * hidden unless this starts it, so it can never cover the page without a script.
 * Once started, CSS alone closes it; the listeners only let people skip it.
 */
const START_INTRO = `(function(){
var e=document.getElementById("${INTRO_ID}");if(!e)return;
try{
if(/^\\/(admin|staff|auth)(\\/|$)/.test(location.pathname)||matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("${INTRO_ID}"))return;
sessionStorage.setItem("${INTRO_ID}","1")
}catch(x){return}
var on=["keydown","pointerdown","wheel"];
function skip(){e.setAttribute("data-state","skip")}
on.forEach(function(n){addEventListener(n,skip,{passive:true,capture:true})});
e.addEventListener("animationend",function(v){if(v.target!==e)return;
e.setAttribute("data-state","done");
on.forEach(function(n){removeEventListener(n,skip,{capture:true})})});
e.setAttribute("data-state","play")
})()`;

/** The opening animation, shown on the first page of each visit. */
export default function BrandIntro() {
  return (
    <>
      <div
        id={INTRO_ID}
        className={styles.intro}
        aria-hidden="true"
        suppressHydrationWarning
      >
        <div className={styles.icon}>
          <BrandDrop motion="once" className={styles.art} />
        </div>
        <svg
          className={styles.words}
          viewBox="55 28 1832 410"
          focusable="false"
        >
          <g className={styles.name}>
            {LETTERS.map((letter, index) => (
              <path
                key={letter}
                fillRule="evenodd"
                style={{ animationDelay: `${1980 + index * 32}ms` }}
                d={letter}
              />
            ))}
          </g>
          <g className={styles.maker}>
            <path
              fillRule="evenodd"
              d="M320 317V243H344L364 287L384 243H407V317H390V270L373 309H355L337 270V317ZM451 317L482 243H498L529 317H510L504 302H475L469 317ZM481 287H498L489.5 264ZM572 317V243H588L624 290V243H641V317H626L589 268V317ZM812 243H863V258H830V274H860V289H830V317H812ZM898 317L929 243H945L976 317H957L951 302H922L916 317ZM928 287H945L936.5 264ZM1129 243H1190V258H1168V317H1151V258H1129ZM1354 317V243H1385Q1419 243 1419 271Q1419 289 1403 295L1421 317H1400L1385 298H1372V317ZM1372 283H1385Q1401 283 1401 270.5Q1401 258 1385 258H1372ZM1467 243H1521V258H1484V272H1516V287H1484V302H1522V317H1467ZM1569 317V243H1600Q1634 243 1634 271Q1634 289 1618 295L1636 317H1615L1600 298H1587V317ZM1587 283H1600Q1616 283 1616 270.5Q1616 258 1600 258H1587Z"
            />
            <path
              className={styles.letterLine}
              d="M701 243V283Q701 310 727 310Q753 310 753 283V243M1243 243V283Q1243 310 1269 310Q1295 310 1295 283V243M1080 262A32 32 0 1 0 1080 299"
            />
          </g>
          <g className={styles.accent}>
            <path className={styles.arrowLeft} d="M61 281L273 268V294Z" />
            <path className={styles.arrowRight} d="M1880 281L1682 268V294Z" />
          </g>
          <g className={styles.tagline}>
            <path d="M61 403.5H314V408.5H61ZM1625 403.5H1880V408.5H1625Z" />
            <circle className={styles.accent} cx="726" cy="408" r="11.5" />
            <circle className={styles.accent} cx="1188" cy="408" r="11.5" />
            <text x="357" y="427" textLength="326">
              PRECISION
            </text>
            <text x="769" y="427" textLength="374">
              INNOVATION
            </text>
            <text x="1232" y="427" textLength="350">
              RELIABILITY
            </text>
          </g>
        </svg>
      </div>
      <script dangerouslySetInnerHTML={{ __html: START_INTRO }} />
    </>
  );
}
