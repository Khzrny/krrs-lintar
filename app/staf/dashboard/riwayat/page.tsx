import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

import { statusBadge } from "@/lib/status";
import { Badge, Card, EmptyState, IconArrowRight, IconClock, IconUsers } from "@/components/ui";

export const metadata = { title: "Staf · Riwayat Verifikasi" };

type Baris = {
  krrsId: number;
  nama: string;
  nim: string | null;
  jenjang: string;
  status: "disetujui" | "ditolak";
  totalSks: number;
  verifiedAt: string;
  catatan: string | null;
};

export default async function RiwayatPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("krrs")
    .select("id, status, total_sks, verified_at, catatan_staf, profiles(nama, nim, jenjang)")
    .not("verified_at", "is", null)
    .order("verified_at", { ascending: false });

  const baris: Baris[] = ((data ?? []) as unknown as Array<{
    id: number;
    status: string;
    total_sks: number;
    verified_at: string | null;
    catatan_staf: string | null;
    profiles: { nama: string; nim: string | null; jenjang: string } | null;
  }>)
    .filter((k) => k.status === "disetujui" || k.status === "ditolak")
    .map((k) => ({
      krrsId: k.id,
      nama: k.profiles?.nama ?? "-",
      nim: k.profiles?.nim ?? null,
      jenjang: k.profiles?.jenjang ?? "-",
      status: k.status as "disetujui" | "ditolak",
      totalSks: k.total_sks,
      verifiedAt: k.verified_at ?? "",
      catatan: k.catatan_staf,
    }));

  const disetujui = baris.filter((b) => b.status === "disetujui").length;
  const ditolak = baris.length - disetujui;

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Riwayat Verifikasi</h1>
          <p className="mt-1 text-sm text-muted">
            Log seluruh KRRS yang sudah diproses (disetujui / ditolak) · TA 2026/2027 Ganjil
          </p>
        </div>
        <Link href="/staf/dashboard">
          <Badge tone="primary" className="cursor-pointer">
            <IconArrowRight className="size-3.5 rotate-180" /> Kembali ke dashboard
          </Badge>
        </Link>
      </div>

      {/* Ringkasan */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex items-center gap-4 p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
            <IconClock className="size-6" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">Disetujui</p>
            <p className="text-xl font-extrabold text-foreground">{disetujui} KRRS</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300">
            <IconUsers className="size-6" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">Ditolak</p>
            <p className="text-xl font-extrabold text-foreground">{ditolak} KRRS</p>
          </div>
        </Card>
      </div>

      {/* Tabel riwayat */}
      <Card>
        {baris.length === 0 ? (
          <EmptyState
            icon={<IconClock className="size-7" />}
            title="Belum ada riwayat"
            desc="KRRS yang sudah diverifikasi (disetujui/ditolak) akan muncul di sini."
          />
        ) : (
          <div className="-mx-4 overflow-x-auto sm:-mx-4">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-(--border) text-left text-xs tracking-wide text-muted uppercase">
                  <th className="px-5 py-3 font-bold">Mahasiswa</th>
                  <th className="px-3 py-3 font-bold">Jenjang</th>
                  <th className="px-3 py-3 text-center font-bold">SKS</th>
                  <th className="px-3 py-3 font-bold">Hasil Verifikasi</th>
                  <th className="px-3 py-3 font-bold">Waktu</th>
                  <th className="px-5 py-3 font-bold">Catatan Staf</th>
                </tr>
              </thead>
              <tbody>
                {baris.map((b) => (
                  <tr key={b.krrsId} className="border-b border-(--border)/60 last:border-0">
                    <td className="px-5 py-3">
                      <p className="font-bold text-foreground">{b.nama}</p>
                      <p className="text-xs text-muted">{b.nim ?? "—"}</p>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone="primary">{b.jenjang}</Badge>
                    </td>
                    <td className="px-3 py-3 text-center font-semibold text-foreground">{b.totalSks}</td>
                    <td className="px-3 py-3">
                      <Badge tone={statusBadge[b.status].tone}>{statusBadge[b.status].label}</Badge>
                    </td>
                    <td className="px-3 py-3 text-xs text-muted">
                      {new Date(b.verifiedAt).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted">
                      {b.status === "ditolak" && b.catatan ? b.catatan : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
