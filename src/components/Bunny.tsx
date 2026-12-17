/**
 * Заяц petrick — маскот приложения.
 * Анимации живут в index.css (.bunny-*).
 */
export function Bunny({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="180"
      height="210"
      viewBox="0 0 180 210"
      fill="none"
      aria-hidden="true"
    >
      <ellipse
        className="bunny-shade"
        cx="86"
        cy="200"
        rx="46"
        ry="6"
        fill="#000"
        opacity=".22"
      />
      <g className="bunny-hop">
        <g className="bunny-body">
          {/* дальнее ухо */}
          <g className="bunny-ear-far">
            <ellipse cx="101" cy="103" rx="8" ry="29" fill="#dfe2f5" />
          </g>
          {/* задняя лапа */}
          <g className="bunny-leg-back">
            <ellipse cx="66" cy="186" rx="28" ry="10" fill="#fff" />
            <circle
              cx="60"
              cy="164"
              r="22"
              fill="#fff"
              stroke="#e3e6f7"
              strokeWidth="2"
            />
          </g>
          {/* хвост */}
          <circle cx="30" cy="148" r="13" fill="#fff" />
          {/* тело */}
          <ellipse
            cx="76"
            cy="155"
            rx="47"
            ry="30"
            fill="#fff"
            transform="rotate(-12 76 155)"
          />
          {/* передняя лапа */}
          <g className="bunny-leg-front">
            <ellipse cx="108" cy="182" rx="9" ry="20" fill="#fff" />
          </g>
          {/* голова */}
          <circle cx="120" cy="136" r="28" fill="#fff" />
          {/* ближнее ухо */}
          <g className="bunny-ear">
            <ellipse cx="114" cy="102" rx="9" ry="31" fill="#fff" />
            <ellipse cx="114" cy="102" rx="4" ry="22" fill="#ffb3c1" />
          </g>
          {/* мордочка */}
          <circle cx="130" cy="130" r="4" fill="#161a33" />
          <circle cx="131.5" cy="128.5" r="1.4" fill="#fff" />
          <ellipse cx="147" cy="139" rx="4" ry="3.5" fill="#ff8fa6" />
          <circle cx="131" cy="146" r="6" fill="#ffb3c1" />
          <path
            d="M146 144q-4 8-12 5"
            stroke="#161a33"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}
