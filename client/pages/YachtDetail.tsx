import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { YACHTS } from "@/lib/yachts";
import { useYachtRental } from "@/context/YachtRentalContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import ExtrasModal from "@/components/yacht/ExtrasModal";
import ReservationModal from "@/components/yacht/ReservationModal";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function YachtDetail() {
  const { id } = useParams();
  const { selectYacht, yacht, setSearch, search, setPassengers, passengers, totals } = useYachtRental();
  const [openExtras, setOpenExtras] = useState(false);
  const [openReserve, setOpenReserve] = useState(false);
  const [imageOpen, setImageOpen] = useState<string | null>(null);
  const [mode, setMode] = useState<'hourly' | 'daily'>(search?.mode || 'hourly');

  useEffect(() => {
    if (id) selectYacht(id);
  }, [id]);

  useEffect(() => {
    setSearch({ mode, region: yacht?.location || "Antalya", date: new Date().toISOString().slice(0,10), days: 1, hours: 2 });
  }, [mode, yacht]);

  const timeSlots = useMemo(() => ["10:00", "12:00", "14:00", "16:00", "18:00"], []);

  if (!yacht) return null;

  return (
    <div className="container max-w-7xl container-px py-6 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
      <main className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {yacht.images.map((src) => (
            <button key={src} onClick={() => setImageOpen(src)}>
              <img src={src} alt={yacht.name} className="w-full h-52 object-cover rounded-lg" />
            </button>
          ))}
        </div>
        <Dialog open={Boolean(imageOpen)} onOpenChange={(v) => !v && setImageOpen(null)}>
          <DialogContent className="p-0 max-w-3xl">
            <DialogTitle className="sr-only">Görüntü Önizleme</DialogTitle>
            {imageOpen && <img src={imageOpen} className="w-full h-full object-cover" />}
          </DialogContent>
        </Dialog>

        {yacht.video && (
          <Card>
            <CardHeader><CardTitle>Tanıtım Videosu</CardTitle></CardHeader>
            <CardContent>
              <div className="aspect-video rounded-lg overflow-hidden">
                <iframe src={yacht.video} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle>Teknede Sunulan İmkanlar</CardTitle></CardHeader>
          <CardContent className="text-sm text-slate-700">Kaptanlı kullanım, güvenlik ekipmanları, müzik sistemi ve daha fazlası.</CardContent>
        </Card>
      </main>

      <aside className="space-y-4">
        <Card>
          <CardHeader><CardTitle>Saatlik / Günlük Kiralama</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <RadioGroup value={mode} onValueChange={(v) => setMode(v as any)} className="flex gap-4">
              <label className="flex items-center gap-2"><RadioGroupItem value="hourly" />Saatlik</label>
              <label className="flex items-center gap-2"><RadioGroupItem value="daily" />Günlük</label>
            </RadioGroup>

            <div>
              <div className="text-xs text-slate-600 mb-1">Çıkış İskeleleri</div>
              <select className="w-full border rounded-md h-10 px-2">
                {yacht.piers.map((p) => (<option key={p}>{p}</option>))}
              </select>
            </div>

            <div>
              <div className="text-xs text-slate-600 mb-1">Tarih</div>
              <Input type="date" defaultValue={new Date().toISOString().slice(0,10)} />
            </div>

            {mode === 'hourly' ? (
              <div className="space-y-2">
                <div className="text-xs text-slate-600">Uygun Saatler</div>
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map((t) => (
                    <button key={t} className="border rounded-md py-2 hover:bg-muted">{t}</button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-xs text-slate-600 mb-1">Tur Süresi (saat)</div>
                    <Input type="number" defaultValue={2} min={1} onChange={(e) => setSearch({ ...(search || { mode, region: yacht.location }), hours: Number(e.target.value || 1), mode })} />
                  </div>
                  <div>
                    <div className="text-xs text-slate-600 mb-1">Yolcu Sayısı</div>
                    <Input type="number" value={passengers} min={1} max={yacht.capacity} onChange={(e) => setPassengers(Number(e.target.value || 1))} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-xs text-slate-600 mb-1">Gün Sayısı</div>
                  <Input type="number" defaultValue={1} min={1} onChange={(e) => setSearch({ ...(search || { mode, region: yacht.location }), days: Number(e.target.value || 1), mode })} />
                </div>
                <div>
                  <div className="text-xs text-slate-600 mb-1">Yolcu Sayısı</div>
                  <Input type="number" value={passengers} min={1} max={yacht.capacity} onChange={(e) => setPassengers(Number(e.target.value || 1))} />
                </div>
              </div>
            )}

            <Button variant="destructive" className="w-full" onClick={() => setOpenExtras(true)}>Yemek ve Hizmet Seçenekleri</Button>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="border rounded-md p-2">
                <div className="text-slate-500">Temel Ücret</div>
                <div className="font-bold">₺ {totals.base.toLocaleString("tr-TR")}</div>
              </div>
              <div className="border rounded-md p-2">
                <div className="text-slate-500">Ekstralar</div>
                <div className="font-bold">₺ {totals.extras.toLocaleString("tr-TR")}</div>
              </div>
              <div className="col-span-2 border rounded-md p-2 text-right">
                <div className="text-slate-500">Toplam</div>
                <div className="text-xl font-extrabold">₺ {totals.total.toLocaleString("tr-TR")}</div>
              </div>
            </div>

            <Button className="w-full" onClick={() => setOpenReserve(true)}>Tekneyi Rezerve Et</Button>
          </CardContent>
        </Card>
      </aside>

      <ExtrasModal open={openExtras} onOpenChange={setOpenExtras} />
      <ReservationModal open={openReserve} onOpenChange={setOpenReserve} />
    </div>
  );
}
