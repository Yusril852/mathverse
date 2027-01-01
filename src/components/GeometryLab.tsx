import { useState } from "react";
export function GeometryLab({
  code,
  onResult,
}: {
  code: string;
  onResult?: (ok: boolean) => void;
}) {
  const [value, set] = useState(2);
  const angle = code === "angle",
    triangle = code === "triangle",
    deg = value * 10,
    r = (deg * Math.PI) / 180;
  const success = angle ? deg === 60 : value === 3;
  return (
    <>
      <p>
        {angle
          ? "Atur sinar agar sudut pelurusnya 120°."
          : triangle
            ? "Segitiga kecil beralas 4 dan tinggi 3. Atur alas segitiga sebangun agar tingginya 9."
            : "Ubah lebar persegi panjang kedua agar sebangun dengan bentuk 4 × 3."}
      </p>
      <svg
        viewBox="0 0 320 165"
        role="img"
        aria-label={
          angle ? "Sudut berpelurus" : triangle ? "Dua segitiga siku-siku" : "Dua persegi panjang"
        }
        fill="#22d3ee44"
        stroke="#22d3ee"
        strokeWidth="2"
      >
        {angle ? (
          <>
            <path d="M15 135H305" />
            <path
              d={`M160 135 L${160 + 115 * Math.cos(r)} ${135 - 115 * Math.sin(r)}`}
              stroke="#fbbf24"
              strokeWidth="4"
            />
            <path
              d={`M208 135 A48 48 0 0 0 ${160 + 48 * Math.cos(r)} ${135 - 48 * Math.sin(r)} L160 135Z`}
            />
          </>
        ) : triangle ? (
          <>
            <path d="M12 145v-24l32 24Z" />
            <path stroke="#fbbf24" d={`M110 145 v-${value * 24} l${value * 32} ${value * 24}Z`} />
          </>
        ) : (
          <>
            <rect x="10" y="121" width="32" height="24" />
            <rect x="110" y="73" width={value * 32} height="72" stroke="#fbbf24" />
          </>
        )}
      </svg>
      <label>
        {angle ? "Sudut" : triangle ? "Faktor skala" : "Lebar persegi panjang kedua"}
        <input
          style={{ width: "100%" }}
          type="range"
          aria-valuetext={
            angle ? deg + " derajat" : triangle ? "Skala " + value : String(value * 4)
          }
          min="1"
          max={angle ? 17 : 5}
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value);
            set(n);
            onResult?.(n === (angle ? 6 : 3));
          }}
        />
      </label>
      <p role="status">
        {angle
          ? `${deg}° + ${180 - deg}° = 180°`
          : triangle
            ? `Alas ${4 * value}, tinggi ${3 * value}. Skala ×${value}.`
            : `Rasio sisi 4 : 3 dan ${4 * value} : 9.`}{" "}
        {success
          ? "Tepat!"
          : angle
            ? "Jumlah sudut pelurus selalu 180°."
            : "Periksa faktor pengali kedua sisi."}
      </p>
    </>
  );
}
