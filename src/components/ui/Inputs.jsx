import { useRef } from 'react';
import { AlertCircle, Calendar, ChevronDown, ImagePlus, Trash2, Check } from 'lucide-react';

export function FieldError({ error }) {
  if (!error) return null;
  return (
    <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700">
      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
      <span>{error}</span>
    </p>
  );
}

export function Textbox({
  id,
  label,
  hint,
  error,
  required,
  leftIcon: LeftIcon,
  rightSlot,
  type = 'text',
  className = '',
  inputClassName = '',
  ...props
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1.5">
          {label} {required && <span className="text-red-600">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {LeftIcon && (
          <LeftIcon
            className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          type={type}
          aria-invalid={Boolean(error)}
          className={`w-full min-h-[46px] rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
            LeftIcon ? 'pl-10' : 'pl-3.5'
          } ${rightSlot ? 'pr-12' : 'pr-3.5'} ${
            error
              ? 'border-red-400 focus:border-red-600 focus:ring-2 focus:ring-red-100'
              : 'border-slate-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-100'
          } ${inputClassName}`}
          {...props}
        />
        {rightSlot && <div className="absolute right-2 flex items-center">{rightSlot}</div>}
      </div>
      {hint && !error && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
      <FieldError error={error} />
    </div>
  );
}

export function TextArea({
  id,
  label,
  hint,
  error,
  required,
  rows = 3,
  className = '',
  ...props
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1.5">
          {label} {required && <span className="text-red-600">*</span>}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors resize-none ${
          error
            ? 'border-red-400 focus:border-red-600 focus:ring-2 focus:ring-red-100'
            : 'border-slate-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-100'
        }`}
        {...props}
      />
      {hint && !error && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
      <FieldError error={error} />
    </div>
  );
}

export function Checkbox({ id, checked, onChange, label, description, error, className = '' }) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-white cursor-pointer hover:border-brand-300 transition-colors min-h-[44px]"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <span
          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
            checked
              ? 'bg-brand-700 border-brand-700 text-white'
              : 'bg-white border-slate-300 text-transparent'
          }`}
          aria-hidden="true"
        >
          <Check className="w-3.5 h-3.5 stroke-[3]" />
        </span>
        <span className="text-xs leading-relaxed">
          <span className="font-semibold text-slate-800 block">{label}</span>
          {description && <span className="text-slate-500 block mt-0.5">{description}</span>}
        </span>
      </label>
      <FieldError error={error} />
    </div>
  );
}

export function DatePicker({ id, label, value, onChange, error, required, max, min, hint, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1.5">
          {label} {required && <span className="text-red-600">*</span>}
        </label>
      )}
      <div className="relative">
        <Calendar
          className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id={id}
          type="date"
          value={value}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          className={`w-full min-h-[46px] rounded-xl border bg-white pl-10 pr-3.5 text-sm text-slate-900 transition-colors ${
            error
              ? 'border-red-400 focus:border-red-600 focus:ring-2 focus:ring-red-100'
              : 'border-slate-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-100'
          }`}
        />
      </div>
      {hint && !error && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
      <FieldError error={error} />
    </div>
  );
}

export function ListPicker({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = 'Pilih salah satu',
  error,
  required,
  hint,
  className = '',
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1.5">
          {label} {required && <span className="text-red-600">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          className={`w-full min-h-[46px] appearance-none rounded-xl border bg-white pl-3.5 pr-10 text-sm text-slate-900 transition-colors ${
            error
              ? 'border-red-400 focus:border-red-600 focus:ring-2 focus:ring-red-100'
              : 'border-slate-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-100'
          }`}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
      </div>
      {hint && !error && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
      <FieldError error={error} />
    </div>
  );
}

export function ImageUpload({
  id = 'image-upload',
  label,
  value,
  onChange,
  hint = 'Format JPG, PNG, atau WebP. Maks. 2 MB.',
  error,
  required,
  presetOptions = [],
}) {
  const inputRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange(String(reader.result));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1.5">
          {label} {required && <span className="text-red-600">*</span>}
        </label>
      )}

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="sr-only"
      />

      {value ? (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3]">
          <img src={value} alt="Pratinjau foto yang diunggah" className="w-full h-full object-cover" />
          <div className="absolute bottom-2.5 right-2.5 flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="min-h-[44px] px-3 rounded-xl bg-white/95 text-slate-800 text-xs font-semibold shadow-sm border border-slate-200 hover:bg-white"
            >
              Ganti Foto
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Hapus foto"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-red-600 text-white shadow-sm hover:bg-red-700"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`w-full rounded-2xl border-2 border-dashed p-6 flex flex-col items-center justify-center gap-2 transition-colors min-h-[144px] ${
            error
              ? 'border-red-400 bg-red-50/40 text-red-700'
              : 'border-slate-300 bg-slate-50 hover:border-brand-500 hover:bg-brand-50/40 text-slate-600'
          }`}
        >
          <div className="w-11 h-11 rounded-2xl bg-white shadow-sm border border-slate-200 flex items-center justify-center text-brand-700">
            <ImagePlus className="w-5 h-5" />
          </div>
          <span className="text-sm font-semibold text-slate-800">Pilih atau Unggah Foto</span>
          <span className="text-[11px] text-slate-500 text-center">{hint}</span>
        </button>
      )}

      {presetOptions.length > 0 && !value && (
        <div className="mt-2.5">
          <p className="text-[11px] font-medium text-slate-500 mb-1.5">Atau pilih contoh cepat (untuk demo):</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {presetOptions.map((opt) => (
              <button
                key={opt.src}
                type="button"
                onClick={() => onChange(opt.src)}
                className="shrink-0 w-16 h-12 rounded-lg overflow-hidden border border-slate-200 hover:border-brand-600 transition-colors"
                title={opt.label}
              >
                <img src={opt.src} alt={opt.label} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      <FieldError error={error} />
    </div>
  );
}
