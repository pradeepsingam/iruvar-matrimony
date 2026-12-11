import styles from "./wedding-ornaments.module.css";

/** Decorative pulli-kolam linework; kept out of the reading and tab order. */
export function Kolam({ className = "" }: { className?: string }) {
  return (
    <svg className={`${styles.kolam} ${className}`} viewBox="0 0 200 200" fill="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M100 18C130 18 145 49 124 70L70 124C49 145 18 130 18 100S49 55 70 76L124 130C145 151 130 182 100 182S55 151 76 130L130 76C151 55 130 18 100 18Z" />
        <path d="M18 100C18 70 49 55 70 76L124 130C145 151 182 130 182 100S151 55 130 76L76 130C55 151 18 130 18 100Z" />
        <path d="M100 42L158 100L100 158L42 100Z" />
        <path d="M100 58L142 100L100 142L58 100Z" />
      </g>
      <g fill="currentColor">
        {[60, 100, 140].flatMap(x => [60, 100, 140].map(y => <circle key={`${x}-${y}`} cx={x} cy={y} r="2" />))}
        <circle cx="100" cy="6" r="2" /><circle cx="194" cy="100" r="2" />
        <circle cx="100" cy="194" r="2" /><circle cx="6" cy="100" r="2" />
      </g>
    </svg>
  );
}

export function Toranam({ className = "" }: { className?: string }) {
  return (
    <svg className={`${styles.toranam} ${className}`} viewBox="0 0 520 110" fill="none" aria-hidden="true" focusable="false">
      <path d="M8 12Q260 84 512 12" stroke="#b58b4c" strokeWidth="1.5" />
      {[32, 78, 124, 170, 216, 262, 308, 354, 400, 446, 492].map((x, index) => {
        const y = 12 + 36 * (1 - ((x - 260) / 252) ** 2);
        return (
          <g key={x} transform={`translate(${x} ${y})`}>
            <g className={styles.leaf} style={{ animationDelay: `${index * -0.35}s` }}>
              <path d="M0 0C-22 14-16 37 1 49C17 32 17 10 0 0Z" fill={index % 2 ? "#727541" : "#58623a"} />
              <path d="M0 4L1 42" stroke="#c2bd7c" strokeWidth="0.8" />
            </g>
            {index % 2 === 0 && <g fill="#d59435"><circle cx="19" cy="8" r="5" /><circle cx="18" cy="14" r="4" /><circle cx="18" cy="20" r="3" /></g>}
          </g>
        );
      })}
    </svg>
  );
}

export function BrassLamp({ className = "" }: { className?: string }) {
  return (
    <svg className={`${styles.lamp} ${className}`} viewBox="0 0 120 220" fill="none" aria-hidden="true" focusable="false">
      <g fill="currentColor">
        <path d="M60 23L64 48H56L60 23Z" />
        <ellipse cx="60" cy="52" rx="9" ry="4" />
        <path d="M18 66Q60 79 102 66L95 78Q60 99 25 78Z" />
        <ellipse cx="60" cy="67" rx="43" ry="5" />
        <path d="M55 87H65L64 147L72 165H48L56 147Z" />
        <ellipse cx="60" cy="110" rx="10" ry="4" /><ellipse cx="60" cy="145" rx="9" ry="4" />
        <path d="M48 164H72L79 190H41Z" /><ellipse cx="60" cy="192" rx="26" ry="6" />
        <path d="M34 193H86L97 205H23Z" /><rect x="22" y="205" width="76" height="5" rx="2.5" />
      </g>
      {[23, 60, 97].map((x, i) => (
        <g key={x} transform={`translate(${x} 65)`}>
          <g className={styles.flame} style={{ animationDelay: `${i * -0.6}s` }}>
            <path d="M0 0C-14-12 2-19 1-31C16-16 11-6 0 0Z" fill="#cd6728" />
            <path d="M0-2C-5-8 1-13 2-17C8-10 6-5 0-2Z" fill="#f2c66d" />
          </g>
        </g>
      ))}
      <path d="M29 74Q60 88 91 74M46 186H74" stroke="#f3d494" strokeWidth="1.3" />
    </svg>
  );
}
