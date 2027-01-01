export const finale = [
  {
    title: "Produksi",
    prompt:
      "Nexus perlu 20 komponen. Gudang punya 4 dan satu paket menghasilkan 2 komponen. Berapa paket yang diperlukan?",
    labels: ["Paket"],
    solution: [8],
    hint: "Kurangi stok gudang dari 20, lalu bagi sisanya dengan 2.",
  },
  {
    title: "Konstruksi",
    prompt:
      "Model penyangga bersisi 3, 4, dan 5 satuan. Bangunan asli sebangun dengan model. Sisi yang bersesuaian dengan sisi 3 satuan panjangnya 12 satuan. Berapa panjang sisi yang bersesuaian dengan 4 lalu 5 satuan?",
    labels: ["Sisi kedua", "Sisi ketiga"],
    solution: [16, 20],
    hint: "Gunakan faktor skala 12 ÷ 3 pada kedua sisi.",
  },
  {
    title: "Distribusi",
    prompt:
      "Kirim satu komponen per titik jaringan. Tentukan jatah tiap kawasan dan alasan pembagiannya.",
    labels: ["Perairan", "Permukiman", "Taman"],
    solution: [10, 6, 4, 1],
    hint: "Samakan jumlah komponen dengan jumlah titik pada tiap batang. Ketiganya harus berjumlah 20.",
  },
] as const;

export function correctFinale(stage: number, answers: readonly number[]) {
  const target = finale[stage]?.solution;
  return target?.length === answers.length && target.every((value, i) => value === answers[i]);
}
