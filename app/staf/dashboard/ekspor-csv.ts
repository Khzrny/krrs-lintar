type BarisCsv = {
  nama: string;
  nim: string | null;
  jenjang: string;
  status: string;
  totalSks: number;
};

/** Ubah data rekap mahasiswa menjadi file CSV lalu unduh otomatis. */
export function unduhCsv(
  baris: BarisCsv[],
  namaFile = "rekap-krrs.csv"
): void {
  const header = "Nama,NIM,Jenjang,Status KRRS,Total SKS";

  // Bungkus nilai yang mengandung koma/tanda kutip dengan tanda kutip ganda
  const esc = (v: string) =>
    v.includes(",") || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v;

  const isi = baris
    .map((b) =>
      [
        esc(b.nama),
        esc(b.nim ?? "-"),
        b.jenjang,
        esc(b.status ?? "-"),
        String(b.totalSks),
      ].join(",")
    )
    .join("\n");

  // \uFEFF (BOM) agar karakter tampil benar saat dibuka di Excel
  const blob = new Blob(["\uFEFF" + header + "\n" + isi], {
    type: "text/csv;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = namaFile;
  a.click();
  URL.revokeObjectURL(url);
}
