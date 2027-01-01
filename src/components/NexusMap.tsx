import { Link } from "react-router-dom";
import { chapters } from "@/game/story/chapters";

/** Jalur langsung dari Hub ringan. Monumen dan jurnal tetap menampilkan rincian tiap misi. */
export function NexusMap({ cores }: { cores?: readonly boolean[] }) {
  const Container = cores ? "nav" : "section";
  return (
    <Container className="route-map" aria-label="Peta kerajaan">
      <svg viewBox="0 0 312 99" aria-hidden="true">
        <defs>
          <linearGradient id="dusk" x2="0" y2="1">
            <stop stopColor="#192963" />
            <stop offset="1" stopColor="#7251a0" />
          </linearGradient>
          <path id="islet" d="M-42 0 -18 -10 23 -10 42 0 28 11 9 13 -4 24 -27 14Z" />
        </defs>
        <path fill="url(#dusk)" d="M0 0H312V99H0Z" />
        <circle cx="199" cy="24" r="14" fill="#ffedbf" />
        <path
          fill="#414584"
          d="m0 58 17-22 48 27 34-26 12 8 28-29 53 50 20-22 39 13 47-36 14 7v71H0Z"
        />
        <path fill="#222e62" d="m0 67 47-18 54 15 27-12 52 21 51-18 81 20v24H0Z" />
        <path
          stroke="#ffe391"
          fill="none"
          strokeWidth="2"
          strokeDasharray="3 4"
          d="M53 68Q100 35 155 52T260 68"
        />
        <g fill="#fff8d5">
          {[
            [22, 19],
            [78, 11],
            [105, 28],
            [180, 7],
            [231, 36],
            [285, 21],
            [124, 79],
          ].map(([x, y]) => (
            <path
              key={x}
              transform={`translate(${x} ${y})`}
              d="M0-4 1-1 4 0 1 1 0 4 -1 1 -4 0 -1-1Z"
            />
          ))}
        </g>
        {[52, 156, 260].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i === 1 ? 53 : 66})`}>
            <use href="#islet" fill="#121e43" />
            <path
              fill={["#fbab59", "#c9a8ff", "#5ce4d6"][i]}
              d="M-42 0 -18 -10 23 -10 42 0 14 6 -20 5Z"
            />
            <path fill="#384785" d="M-37 3 -17 7 3 7 -4 21 -26 12Z" />
          </g>
        ))}
        <g stroke="#381e3a" strokeWidth="2" strokeLinejoin="round">
          <path fill="#ce643d" d="M25 65V43l12 5V24h8v22l11-6v8l14-8v25Z" />
          <path fill="#ffcf64" d="M33 57h6v8h-6zm12 0h6v8h-6zm12 0h6v8h-6z" />
          <circle cx="70" cy="55" r="11" fill="#f9ae46" />
          <circle cx="70" cy="55" r="5" fill="#773955" />
        </g>
        <path
          d="M40 20c-1-6 9-5 7-11"
          fill="none"
          stroke="#ffe2c7"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          fill="#b893ff"
          d="m155 6 14 23-14 26-13-26ZM128 28l12 3 7 21-16-9ZM180 24l-11 9-6 18 16-14Z"
        />
        <path fill="#fff6ff" d="m155 6 1 23h-14Zm14 23-14 26 1-26ZM128 28l12 3 7 21Z" />
        <path fill="#55c8fb" d="M236 67h47l-7 7h-29Z" />
        <path fill="#fff6cf" d="M251 35v29h-20Zm4 9 16 20h-16Z" />
        <path stroke="#a96038" strokeWidth="4" d="M276 65q6-15 2-28" />
        <path
          fill="#50df9f"
          d="M278 38q-13-14-23 3l17-2q-10 4-10 13l16-10 14 9q0-9-8-11l16 1q-9-14-20-5l-6-13Z"
        />
      </svg>
      {chapters.map((c, i) =>
        cores ? (
          <Link to={c.route} key={c.core}>
            {c.core}
            <small>{cores[i] ? "✓ Pulih" : "Jelajahi →"}</small>
          </Link>
        ) : (
          <div key={c.core}>
            {c.core}
            <small>{c.missions.length} misi</small>
          </div>
        ),
      )}
    </Container>
  );
}
