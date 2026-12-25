import { useState } from "react";
export function StatisticsLab({ code }: { code: string }) {
  const [counts, setCounts] = useState([2, 3, 5]);
  const [choice, setChoice] = useState("");
  const labels = ["Baca", "Musik", "Olahraga"];
  const total = counts.reduce((a, b) => a + b, 0);
  if (code === "decision")
    return (
      <>
        <p>
          Diagram apa yang paling jelas untuk memperlihatkan perubahan jumlah pengunjung dari hari
          ke hari?
        </p>
        {["Batang", "Lingkaran", "Garis"].map((x) => (
          <button
            type="button"
            key={x}
            className="btn alt"
            aria-pressed={choice === x}
            onClick={() => setChoice(x)}
          >
            {x}
          </button>
        ))}
        <p role="status">
          {choice === "Garis"
            ? "Tepat. Garis memudahkan melihat tren harian."
            : choice
              ? "Coba diagram yang menghubungkan titik menurut urutan waktu."
              : ""}
        </p>
      </>
    );
  if (code === "research")
    return (
      <>
        <p>Untuk mengetahui kegiatan favorit seluruh kelas, siapa yang sebaiknya menjawab?</p>
        {["Hanya anggota klub", "Seluruh kelas"].map((x) => (
          <button
            type="button"
            key={x}
            className="btn alt"
            aria-pressed={choice === x}
            onClick={() => setChoice(x)}
          >
            {x}
          </button>
        ))}
        <p role="status">
          {choice === "Seluruh kelas"
            ? "Tepat. Catat setiap jawaban sebagai kategori."
            : choice
              ? "Anggota klub belum tentu mewakili kelas."
              : ""}
        </p>
      </>
    );
  const colors = ["#38bdf8", "#facc15", "#c084fc"];
  let offset = 0;
  const slices = counts.map((n, i) => {
    const start = offset;
    offset += n;
    return `${colors[i]} ${total ? (100 * start) / total : 0}% ${total ? (100 * offset) / total : 0}%`;
  });
  return (
    <>
      <p>Ubah frekuensi kegiatan favorit. Perhatikan perubahan diagram.</p>
      {labels.map((label, i) => (
        <label key={label} style={{ display: "block" }}>
          {label} · {counts[i]}
          <input
            style={{ width: "100%" }}
            type="range"
            min={0}
            max={10}
            value={counts[i]}
            onChange={(e) =>
              setCounts(counts.map((n, j) => (i === j ? Number(e.target.value) : n)))
            }
          />
        </label>
      ))}
      {code === "pie" ? (
        <div
          role="img"
          aria-label="Diagram lingkaran kegiatan favorit"
          style={{
            width: 160,
            height: 160,
            borderRadius: "50%",
            margin: "12px auto",
            background: total ? `conic-gradient(${slices.join(",")})` : "#44506b",
          }}
        />
      ) : (
        <div
          role="img"
          aria-label="Diagram batang kegiatan favorit"
          style={{
            display: "flex",
            gap: 12,
            alignItems: "end",
            height: 125,
            borderBottom: "1px solid white",
          }}
        >
          {counts.map((n, i) => (
            <div key={labels[i]} style={{ width: "30%", height: 12 * n, background: colors[i] }} />
          ))}
        </div>
      )}
      <ul>
        {labels.map((label, i) => (
          <li key={label} style={{ color: colors[i] }}>
            {label} · {counts[i]}
            {code === "pie" && total > 0 ? ` · ${((100 * counts[i]!) / total).toFixed(1)}%` : ""}
          </li>
        ))}
      </ul>
      <p role="status">
        {total ? `Total ${total} respons` : "Tambahkan respons untuk menampilkan proporsi."}
      </p>
    </>
  );
}
