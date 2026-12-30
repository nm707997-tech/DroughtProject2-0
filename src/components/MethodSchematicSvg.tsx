interface MethodSchematicSvgProps {
  variant: 'chain-tanks' | 'percolation-pit' | 'contour-trench';
}

export function MethodSchematicSvg({ variant }: MethodSchematicSvgProps) {
  if (variant === 'chain-tanks') {
    return (
      <svg
        viewBox="0 0 400 300"
        role="img"
        aria-label="Schematic of interconnected Kakatiya chain tanks cascading runoff down a valley"
        className="h-full w-full bg-[#EDF3F5]"
      >
        <rect x="0" y="0" width="400" height="300" fill="#EDF3F5" />
        {/* Sky & contour grid */}
        <path d="M0 95 Q90 65 180 112 T400 175 L400 300 L0 300 Z" fill="#DFE7E2" />
        <path d="M0 145 L95 145 L112 162 L215 162 L236 188 L345 188 L400 220 L400 300 L0 300 Z" fill="#C9D6D0" />
        {/* Granite base */}
        <path d="M0 245 Q110 232 220 248 T400 258 L400 300 L0 300 Z" fill="#AEB9BE" />
        {/* Tank 1 (Upper) */}
        <path d="M26 112 L106 112 L106 146 L26 146 Z" fill="#0B6E82" opacity="0.88" />
        <path d="M106 104 L118 148 L102 148 Z" fill="#5D6F78" />
        {/* Overflow weir arrow 1 */}
        <path d="M112 114 Q130 114 134 134" fill="none" stroke="#0EA5C6" strokeWidth="3" strokeDasharray="4 3" />
        {/* Tank 2 (Middle) */}
        <path d="M132 136 L224 136 L224 164 L132 164 Z" fill="#0B6E82" opacity="0.92" />
        <path d="M224 128 L238 172 L220 172 Z" fill="#5D6F78" />
        {/* Overflow weir arrow 2 */}
        <path d="M232 140 Q252 140 258 164" fill="none" stroke="#0EA5C6" strokeWidth="3" strokeDasharray="4 3" />
        {/* Tank 3 (Lower) */}
        <path d="M254 162 L352 162 L352 190 L254 190 Z" fill="#0F766E" opacity="0.92" />
        <path d="M352 154 L368 198 L348 198 Z" fill="#5D6F78" />
        {/* Percolation arrows into aquifer */}
        {[66, 178, 304].map((x, idx) => (
          <g key={x}>
            <line
              x1={x}
              y1={152 + idx * 20}
              x2={x}
              y2={250}
              stroke="#0EA5C6"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <polygon
              points={`${x - 4},${246} ${x + 4},${246} ${x},${255}`}
              fill="#0EA5C6"
            />
          </g>
        ))}
        {/* Labels */}
        <text x="66" y="102" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Upper Tank</text>
        <text x="178" y="126" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Mid Tank</text>
        <text x="303" y="152" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Lower Tank</text>
        <text x="200" y="276" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">Weathered &amp; Fractured Granite Aquifer</text>
      </svg>
    );
  }

  if (variant === 'percolation-pit') {
    return (
      <svg
        viewBox="0 0 400 300"
        role="img"
        aria-label="Cross-section schematic of a layered percolation pit showing coarse sand, gravel, and boulders feeding fractured rock"
        className="h-full w-full bg-[#EDF3F5]"
      >
        <rect x="0" y="0" width="400" height="300" fill="#EDF3F5" />
        {/* Ground slab */}
        <rect x="0" y="68" width="400" height="16" fill="#C7D2D8" />
        {/* Soil layers */}
        <rect x="0" y="84" width="400" height="62" fill="#E3D7C8" />
        <rect x="0" y="146" width="400" height="72" fill="#CFD5D8" />
        <rect x="0" y="218" width="400" height="82" fill="#A9B9C2" />
        {/* Roof inlet pipe */}
        <path d="M52 24 L52 104 L126 104" fill="none" stroke="#0B6E82" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M52 24 L52 104 L126 104" fill="none" stroke="#53B8CC" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {/* Pit Masonry Walls */}
        <rect x="122" y="68" width="156" height="152" fill="#F8FAFB" stroke="#49606C" strokeWidth="3" />
        {/* Grating */}
        <line x1="122" y1="68" x2="278" y2="68" stroke="#102029" strokeWidth="5" strokeDasharray="8 5" />
        {/* Sand layer */}
        <rect x="125" y="114" width="150" height="34" fill="#E7D8B1" />
        {/* Gravel layer */}
        <rect x="125" y="148" width="150" height="34" fill="#BAC5CA" />
        {[140, 158, 178, 198, 218, 238, 256].map((cx, i) => (
          <circle key={cx} cx={cx} cy={i % 2 === 0 ? 160 : 171} r="5" fill="#7D8C93" />
        ))}
        {/* Boulder layer */}
        <rect x="125" y="182" width="150" height="36" fill="#95A4AC" />
        {[145, 175, 205, 235, 260].map((cx) => (
          <ellipse key={cx} cx={cx} cy={200} rx="12" ry="9" fill="#5D6F78" />
        ))}
        {/* Water percolating into aquifer */}
        {[155, 200, 245].map((x) => (
          <g key={x}>
            <line x1={x} y1="220" x2={x} y2="262" stroke="#0EA5C6" strokeWidth="2.5" strokeDasharray="4 4" />
            <polygon points={`${x - 4},258 ${x + 4},258 ${x},266`} fill="#0EA5C6" />
          </g>
        ))}
        {/* Callout labels */}
        <text x="292" y="135" fill="#102029" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Coarse Sand</text>
        <text x="292" y="169" fill="#102029" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">20 mm Gravel</text>
        <text x="292" y="204" fill="#102029" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">40 mm Boulders</text>
        <text x="200" y="284" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">Recharge to Water Table (2.0 m deep)</text>
        <text x="64" y="20" textAnchor="middle" fill="#0B6E82" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Filtered Inlet</text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label="Schematic of staggered contour trenches and bunds slowing runoff down a sloping dryland plot"
      className="h-full w-full bg-[#EDF3F5]"
    >
      <rect x="0" y="0" width="400" height="300" fill="#EDF3F5" />
      {/* Hillside profile */}
      <path d="M0 78 L95 110 L108 128 L128 118 L215 152 L228 170 L248 160 L345 196 L358 214 L382 204 L400 212 L400 300 L0 300 Z" fill="#D9CFC3" />
      <path d="M0 198 Q180 232 400 258 L400 300 L0 300 Z" fill="#B2C0C6" />
      {/* Water trapped in contour trenches */}
      <path d="M98 116 L112 128 L124 120 Z" fill="#0B6E82" />
      <path d="M218 158 L232 170 L244 162 Z" fill="#0B6E82" />
      <path d="M348 202 L362 214 L376 206 Z" fill="#0B6E82" />
      {/* Native grass tufts on bunds */}
      {[129, 249, 381].map((x, idx) => {
        const y = 117 + idx * 43;
        return (
          <g key={x} stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round">
            <line x1={x} y1={y} x2={x - 5} y2={y - 16} />
            <line x1={x} y1={y} x2={x} y2={y - 20} />
            <line x1={x} y1={y} x2={x + 6} y2={y - 15} />
          </g>
        );
      })}
      {/* Infiltration plumes */}
      {[110, 230, 360].map((x, idx) => (
        <line
          key={x}
          x1={x}
          y1={134 + idx * 42}
          x2={x - 8}
          y2={245}
          stroke="#0EA5C6"
          strokeWidth="2.2"
          strokeDasharray="4 4"
        />
      ))}
      {/* Labels */}
      <text x="115" y="92" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Trench + Bund 1</text>
      <text x="235" y="132" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Trench + Bund 2</text>
      <text x="342" y="176" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Lower Trench</text>
      <text x="200" y="280" textAnchor="middle" fill="#102029" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">Moisture Held Across Slope</text>
    </svg>
  );
}
