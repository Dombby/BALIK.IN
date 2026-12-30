import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Lock, ShieldCheck, ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CITIES, ROLES } from '../data/constants';
import { TopBar } from '../components/layout/TopBar';
import { Stepper, StickyActionBar, EmptyState } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { Checkbox, DatePicker, ImageUpload, ListPicker, TextArea, Textbox } from '../components/ui/Inputs';
import { TypeBadge } from '../components/ui/Badge';
import { formatDateLong, normalizePhone } from '../utils/format';

const STEPS = ['Kategori', 'Detail', 'Lokasi', 'Tinjau'];

const DEMO_PRESET_IMAGES = [
  { label: 'Dompet', src: '/images/wallet_brown.jpg' },
  { label: 'Kunci', src: '/images/keys_honda.jpg' },
  { label: 'TWS', src: '/images/earbuds_white.jpg' },
  { label: 'Tumbler', src: '/images/tumbler_sage.jpg' },
  { label: 'Kacamata', src: '/images/glasses_tortoise.jpg' },
  { label: 'Helm', src: '/images/helmet_white.jpg' },
];

export function ReportFormPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { role, currentUser, addItemReport } = useApp();

  const initialType = searchParams.get('type') === 'ditemukan' ? 'ditemukan' : 'hilang';
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    type: initialType,
    category: '',
    title: '',
    generalDesc: '',
    secretPrompt: 'Sebutkan isi dalam, stiker, atau tanda khusus yang hanya pemilik ketahui.',
    secretAnswer: '',
    image: '',
    city: 'banjarmasin',
    area: '',
    locationDetail: '',
    date: new Date().toISOString().slice(0, 10),
    time: '12:00',
    phone: currentUser?.phone || '',
    agreeTruth: false,
  });

  if (role === ROLES.GUEST) {
    return (
      <div className="flex-1 flex flex-col bg-surface">
        <TopBar title="Buat Laporan" showBack showMenu={false} />
        <div className="p-5 flex-1 flex items-center">
          <EmptyState
            icon={Lock}
            title="Masuk untuk membuat laporan"
            description="Laporan barang hilang atau temuan memerlukan akun Member agar progres dan klaim dapat dipantau dengan aman."
            action={
              <Button
                fullWidth
                onClick={() => navigate('/auth', { state: { from: `/report?type=${initialType}` } })}
              >
                Masuk / Daftar Sekarang
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const selectedCityObj = CITIES.find((c) => c.id === form.city) || CITIES[0];

  const validateStep = (idx) => {
    const errs = {};
    if (idx === 0) {
      if (!form.category) errs.category = 'Pilih salah satu kategori barang.';
    }
    if (idx === 1) {
      if (form.title.trim().length < 4) errs.title = 'Judul barang minimal 4 karakter.';
      if (form.generalDesc.trim().length < 10)
        errs.generalDesc = 'Tuliskan ciri umum minimal 10 karakter (warna, ukuran, kondisi).';
      if (form.secretPrompt.trim().length < 8)
        errs.secretPrompt = 'Tuliskan pertanyaan verifikasi minimal 8 karakter.';
      if (form.secretAnswer.trim().length < 5)
        errs.secretAnswer = 'Ciri khusus rahasia wajib diisi untuk mencegah klaim palsu.';
    }
    if (idx === 2) {
      if (!form.city) errs.city = 'Pilih kota kejadian.';
      if (!form.area) errs.area = 'Pilih area kampus atau ruang publik.';
      if (form.locationDetail.trim().length < 5)
        errs.locationDetail = 'Jelaskan titik lokasi lebih spesifik (mis. lantai, meja, parkiran).';
      if (!form.date) errs.date = 'Tanggal kejadian wajib diisi.';
      if (normalizePhone(form.phone).length < 10)
        errs.phone = 'Masukkan nomor HP aktif yang valid (minimal 10 digit).';
    }
    if (idx === 3) {
      if (!form.agreeTruth)
        errs.agreeTruth = 'Centang pernyataan kebenaran informasi sebelum mengirim.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const prev = () => setStep((s) => Math.max(0, s - 1));

  const submit = () => {
    if (!validateStep(3)) return;
    const created = addItemReport(form);
    navigate('/success', {
      replace: true,
      state: {
        kind: 'report',
        title: 'Laporan Berhasil Dikirim!',
        subtitle:
          'Laporan Anda kini berstatus Dilaporkan dan sedang menunggu verifikasi Admin sebelum tayang publik.',
        ticketCode: created.ticketCode,
        itemId: created.id,
        itemType: created.type,
      },
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar
        title={form.type === 'hilang' ? 'Laporkan Barang Hilang' : 'Laporkan Barang Temuan'}
        subtitle={`Langkah ${step + 1} dari ${STEPS.length}`}
        showBack
        showMenu={false}
      />

      <div className="bg-white border-b border-slate-200 px-4 py-3 shrink-0">
        <Stepper steps={STEPS} currentIndex={step} />
      </div>

      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4 mobile-scroll">
        {/* LANGKAH 1: Kategori & Tipe */}
        {step === 0 && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 mb-2">Jenis Laporan</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => update('type', 'hilang')}
                  className={`p-3 rounded-2xl border-2 text-left transition-all min-h-[76px] ${
                    form.type === 'hilang'
                      ? 'bg-lost-bg border-lost-solid'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <AlertCircle
                    className={`w-5 h-5 mb-1.5 ${
                      form.type === 'hilang' ? 'text-lost-solid' : 'text-slate-400'
                    }`}
                  />
                  <div className="text-xs font-extrabold text-slate-900">Saya Kehilangan</div>
                  <div className="text-[10px] text-slate-500">Barang milik saya hilang</div>
                </button>
                <button
                  type="button"
                  onClick={() => update('type', 'ditemukan')}
                  className={`p-3 rounded-2xl border-2 text-left transition-all min-h-[76px] ${
                    form.type === 'ditemukan'
                      ? 'bg-found-bg border-found-solid'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <CheckCircle2
                    className={`w-5 h-5 mb-1.5 ${
                      form.type === 'ditemukan' ? 'text-found-solid' : 'text-slate-400'
                    }`}
                  />
                  <div className="text-xs font-extrabold text-slate-900">Saya Menemukan</div>
                  <div className="text-[10px] text-slate-500">Ingin bantu kembalikan</div>
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-extrabold text-slate-900 mb-2">
                Pilih Kategori Barang <span className="text-red-600">*</span>
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {CATEGORIES.map((cat) => {
                  const active = form.category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => update('category', cat.id)}
                      className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 text-left transition-all min-h-[58px] ${
                        active
                          ? 'bg-brand-50 border-brand-700'
                          : 'bg-white border-slate-200 hover:border-brand-300'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cat.tint}`}>
                        <CategoryIcon name={cat.icon} className="w-4.5 h-4.5" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 leading-tight">
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.category && (
                <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                  {errors.category}
                </p>
              )}
            </div>
          </div>
        )}

        {/* LANGKAH 2: Detail, Ciri Khusus & Foto */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <Textbox
              id="report-title"
              label="Nama / Judul Barang"
              required
              placeholder="Contoh: Dompet Kulit Cokelat Lipat Dua"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              error={errors.title}
            />
            <TextArea
              id="report-general"
              label="Ciri Umum (Ditampilkan Publik)"
              required
              rows={3}
              placeholder="Jelaskan warna, ukuran, atau kondisi luar barang. Jangan tulis isi sensitif seperti nomor KTP/PIN."
              value={form.generalDesc}
              onChange={(e) => update('generalDesc', e.target.value)}
              error={errors.generalDesc}
            />

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-800 mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-xs font-extrabold text-amber-950">
                    Ciri Khusus Rahasia (Privasi)
                  </h3>
                  <p className="text-[11px] text-amber-900 leading-snug">
                    Disembunyikan dari publik. Hanya dipakai Admin untuk mencocokkan klaim.
                  </p>
                </div>
              </div>
              <Textbox
                id="report-secret-prompt"
                label="Pertanyaan Verifikasi untuk Pengklaim"
                required
                value={form.secretPrompt}
                onChange={(e) => update('secretPrompt', e.target.value)}
                error={errors.secretPrompt}
              />
              <TextArea
                id="report-secret-answer"
                label="Jawaban Ciri Khusus (Hanya Dilihat Admin)"
                required
                rows={2}
                placeholder="Contoh: Ada kartu perpus atas nama Budi dan baret di pojok kiri."
                value={form.secretAnswer}
                onChange={(e) => update('secretAnswer', e.target.value)}
                error={errors.secretAnswer}
              />
            </div>

            <ImageUpload
              id="report-image"
              label="Foto Barang (Opsional tetapi sangat membantu)"
              value={form.image}
              onChange={(val) => update('image', val)}
              presetOptions={DEMO_PRESET_IMAGES}
            />
          </div>
        )}

        {/* LANGKAH 3: Lokasi & Waktu */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <ListPicker
              id="report-city"
              label="Kota Kejadian"
              required
              placeholder=""
              value={form.city}
              onChange={(val) => {
                update('city', val);
                update('area', '');
              }}
              options={CITIES.map((c) => ({ value: c.id, label: c.label }))}
              error={errors.city}
            />
            <ListPicker
              id="report-area"
              label="Area Kampus / Ruang Publik"
              required
              placeholder="Pilih area terdekat"
              value={form.area}
              onChange={(val) => update('area', val)}
              options={selectedCityObj.areas.map((a) => ({ value: a, label: a }))}
              error={errors.area}
            />
            <TextArea
              id="report-location-detail"
              label="Detail Titik Lokasi"
              required
              rows={2}
              placeholder="Contoh: Dekat tangga lantai 2 Gedung B, sebelah mesin fotokopi."
              value={form.locationDetail}
              onChange={(e) => update('locationDetail', e.target.value)}
              error={errors.locationDetail}
            />
            <div className="grid grid-cols-2 gap-3">
              <DatePicker
                id="report-date"
                label="Tanggal"
                required
                value={form.date}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(val) => update('date', val)}
                error={errors.date}
              />
              <Textbox
                id="report-time"
                label="Perkiraan Jam"
                type="time"
                value={form.time}
                onChange={(e) => update('time', e.target.value)}
              />
            </div>
            <Textbox
              id="report-phone"
              label="Nomor HP Aktif (Disembunyikan Publik)"
              type="tel"
              required
              placeholder="0812 3456 7890"
              hint="Hanya dibuka kepada pengklaim setelah Admin menyetujui klaim."
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              error={errors.phone}
            />
          </div>
        )}

        {/* LANGKAH 4: Tinjau & Kirim */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
            <Card className="overflow-hidden">
              {form.image && (
                <div className="aspect-[16/9] bg-slate-100">
                  <img src={form.image} alt="Pratinjau barang" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <TypeBadge type={form.type} />
                  <span className="text-[11px] font-semibold text-brand-700">
                    {CATEGORIES.find((c) => c.id === form.category)?.label}
                  </span>
                </div>
                <h2 className="text-base font-extrabold text-slate-900">{form.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{form.generalDesc}</p>
                <div className="h-px bg-slate-100" />
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="text-slate-400 text-[10px]">Lokasi</dt>
                    <dd className="font-semibold text-slate-800">{form.area}</dd>
                    <dd className="text-[11px] text-slate-500">{selectedCityObj.label}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 text-[10px]">Tanggal &amp; Jam</dt>
                    <dd className="font-semibold text-slate-800">{formatDateLong(form.date)}</dd>
                    <dd className="text-[11px] text-slate-500">{form.time} WITA</dd>
                  </div>
                </dl>
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                  <strong>Ciri Khusus (Rahasia):</strong> {form.secretAnswer}
                </div>
              </div>
            </Card>

            <Checkbox
              id="report-agree"
              checked={form.agreeTruth}
              onChange={(val) => update('agreeTruth', val)}
              label="Informasi laporan ini benar dan dapat dipertanggungjawabkan"
              description="Laporan akan ditinjau oleh Admin sebelum ditayangkan ke publik."
              error={errors.agreeTruth}
            />
          </div>
        )}
      </main>

      <StickyActionBar>
        <div className="flex gap-2.5">
          {step > 0 && (
            <Button variant="secondary" onClick={prev} className="shrink-0">
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </Button>
          )}
          {step < STEPS.length - 1 ? (
            <Button id="btn-report-next" fullWidth onClick={next}>
              <span>Lanjut ke {STEPS[step + 1]}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button id="btn-report-submit" fullWidth onClick={submit}>
              Kirim Laporan
            </Button>
          )}
        </div>
      </StickyActionBar>
    </div>
  );
}
