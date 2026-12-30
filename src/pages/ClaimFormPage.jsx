import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLES } from '../data/constants';
import { TopBar } from '../components/layout/TopBar';
import { Breadcrumbs, EmptyState, StickyActionBar } from '../components/ui/Feedback';
import { Card } from '../components/ui/Card';
import { TypeBadge } from '../components/ui/Badge';
import { Checkbox, ImageUpload, TextArea, Textbox } from '../components/ui/Inputs';
import { Button } from '../components/ui/Button';
import { SafeImage } from '../components/ui/SafeImage';
import { normalizePhone } from '../utils/format';

export function ClaimFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, role, currentUser, submitClaim } = useApp();

  const item = useMemo(() => items.find((i) => i.id === id), [items, id]);

  const [answer, setAnswer] = useState('');
  const [proofImage, setProofImage] = useState('');
  const [notes, setNotes] = useState('');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});

  if (role === ROLES.GUEST) {
    return (
      <div className="flex-1 flex flex-col bg-surface">
        <TopBar title="Klaim Barang" showBack showMenu={false} />
        <div className="p-5 flex-1 flex items-center">
          <EmptyState
            icon={Lock}
            title="Masuk untuk mengajukan klaim"
            description="Demi keamanan pemilik, pengajuan klaim barang hanya tersedia untuk akun Member."
            action={
              <Button fullWidth onClick={() => navigate('/auth', { state: { from: `/items/${id}/claim` } })}>
                Masuk Sekarang
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex-1 flex flex-col bg-surface">
        <TopBar title="Klaim Barang" showBack showMenu={false} />
        <div className="p-5">
          <EmptyState
            title="Barang tidak ditemukan"
            action={<Button fullWidth onClick={() => navigate('/search')}>Kembali ke Pencarian</Button>}
          />
        </div>
      </div>
    );
  }

  const handleSubmit = () => {
    const errs = {};
    if (answer.trim().length < 8)
      errs.answer = 'Jelaskan ciri khusus lebih detail (minimal 8 karakter).';
    if (normalizePhone(phone).length < 10)
      errs.phone = 'Masukkan nomor HP aktif yang valid.';
    if (!agree)
      errs.agree = 'Centang pernyataan kejujuran sebelum mengirim klaim.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const claim = submitClaim({
      itemId: item.id,
      verificationAnswer: answer,
      proofImage,
      notes,
      phone,
    });

    navigate('/success', {
      replace: true,
      state: {
        kind: 'claim',
        title: 'Klaim Berhasil Terkirim!',
        subtitle:
          'Admin akan membandingkan jawaban ciri khusus Anda dengan data rahasia pelapor. Nomor HP akan dibuka setelah disetujui.',
        ticketCode: claim.ticketCode,
        itemId: item.id,
      },
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar title="Verifikasi Klaim Barang" subtitle={item.ticketCode} showBack showMenu={false} />

      <main className="flex-1 overflow-y-auto mobile-scroll">
        <div className="px-4 py-2 bg-white border-b border-slate-100">
          <Breadcrumbs
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Detail', to: `/items/${item.id}` },
              { label: 'Klaim' },
            ]}
          />
        </div>

        <div className="p-4 space-y-4">
          {/* Ringkasan barang */}
          <Card className="p-3 flex items-center gap-3">
            <SafeImage
              src={item.image}
              alt={item.title}
              className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
            />
            <div className="min-w-0">
              <TypeBadge type={item.type} className="mb-1" />
              <h2 className="text-xs font-extrabold text-slate-900 line-clamp-1">{item.title}</h2>
              <p className="text-[11px] text-slate-500 truncate">{item.area}</p>
            </div>
          </Card>

          {/* Pertanyaan verifikasi ciri khusus */}
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-800 mt-0.5 shrink-0" />
            <div className="text-xs text-amber-950">
              <p className="font-bold">Pertanyaan Verifikasi dari Pelapor:</p>
              <p className="mt-1 text-[11px] leading-relaxed">{item.secretPrompt}</p>
            </div>
          </div>

          <TextArea
            id="claim-answer"
            label="Jawaban Ciri Khusus Anda"
            required
            rows={3}
            placeholder="Tuliskan detail yang hanya diketahui pemilik asli barang..."
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (errors.answer) setErrors((p) => ({ ...p, answer: '' }));
            }}
            error={errors.answer}
          />

          <ImageUpload
            id="claim-proof"
            label="Unggah Bukti Kepemilikan (Opsional)"
            hint="Foto lama bersama barang, nota pembelian, atau screenshot Bluetooth."
            value={proofImage}
            onChange={setProofImage}
            presetOptions={[
              { label: 'Foto Bukti Demo', src: item.image },
            ]}
          />

          <Textbox
            id="claim-phone"
            label="Nomor HP Aktif Anda"
            type="tel"
            required
            placeholder="0812 3456 7890"
            hint="Hanya dibagikan ke pelapor bila klaim disetujui Admin."
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
            }}
            error={errors.phone}
          />

          <TextArea
            id="claim-notes"
            label="Catatan Tambahan (Opsional)"
            rows={2}
            placeholder="Misal waktu perkiraan tertinggal atau titik temu yang disarankan."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <Checkbox
            id="claim-agree"
            checked={agree}
            onChange={(val) => {
              setAgree(val);
              if (errors.agree) setErrors((p) => ({ ...p, agree: '' }));
            }}
            label="Saya menyatakan barang ini benar milik saya / saya temukan"
            description="Klaim palsu dapat mengakibatkan akun dinonaktifkan oleh Admin."
            error={errors.agree}
          />
        </div>
      </main>

      <StickyActionBar>
        <Button id="btn-submit-claim" fullWidth size="lg" onClick={handleSubmit}>
          Kirim Pengajuan Klaim
        </Button>
      </StickyActionBar>
    </div>
  );
}
