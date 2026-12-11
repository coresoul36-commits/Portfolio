import { useState } from 'react';
import { Code2 } from 'lucide-react';
import type { PreviewVariant } from '../types/portfolio';

interface ProjectVisualProps {
  title: string;
  category: string;
  imageUrl: string;
  previewVariant: PreviewVariant;
  className?: string;
}

export function ProjectVisual({
  title,
  category,
  imageUrl,
  previewVariant,
  className = '',
}: ProjectVisualProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const hasValidRemoteUrl =
    imageUrl.trim().length > 0 &&
    (imageUrl.startsWith('https://') || imageUrl.startsWith('http://')) &&
    !imageFailed;

  if (hasValidRemoteUrl) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 dark:bg-[#111827] ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const backdropClass =
    previewVariant === 'ecommerce'
      ? 'bg-gradient-to-br from-[#fff2ec] via-[#ffe6da] to-[#f8fafc] dark:from-[#261816] dark:via-[#1b151a] dark:to-[#111827]'
      : previewVariant === 'university'
        ? 'bg-gradient-to-br from-[#eaf1ff] via-[#dfeaff] to-[#eef7ff] dark:from-[#131e36] dark:via-[#11192d] dark:to-[#0f172a]'
        : previewVariant === 'weather'
          ? 'bg-gradient-to-br from-[#e6f9fc] via-[#dcf3ff] to-[#eef8ff] dark:from-[#0f2430] dark:via-[#111d2e] dark:to-[#0f172a]'
          : 'bg-gradient-to-br from-[#eef2ff] via-[#e8f0fe] to-[#f1f5f9] dark:from-[#161c33] dark:via-[#121829] dark:to-[#0f172a]';

  return (
    <div
      className={`relative overflow-hidden p-5 sm:p-6 ${backdropClass} ${className}`}
      aria-label={`${title} dual-panel preview`}
    >
      {previewVariant === 'ecommerce' && <EcommerceDualMockup />}
      {previewVariant === 'university' && <UniversityDualMockup />}
      {previewVariant === 'weather' && <WeatherDualMockup />}
      {previewVariant !== 'ecommerce' &&
        previewVariant !== 'university' &&
        previewVariant !== 'weather' && <GenericProjectFallback title={title} category={category} />}
    </div>
  );
}

function EcommerceDualMockup() {
  return (
    <svg
      viewBox="0 0 480 300"
      className="h-full w-full drop-shadow-md transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      role="img"
      aria-hidden="true"
    >
      {/* Left Tall Showcase Panel (Deep Espresso & Coral Storefront) */}
      <rect x="14" y="12" width="218" height="276" rx="12" fill="#18181b" />
      <rect x="14" y="12" width="218" height="28" rx="12" fill="#27272a" />
      <circle cx="30" cy="26" r="3.5" fill="#fb7185" />
      <circle cx="42" cy="26" r="3.5" fill="#fbbf24" />
      <circle cx="54" cy="26" r="3.5" fill="#34d399" />
      <rect x="30" y="54" width="84" height="7" rx="3.5" fill="#fb923c" />
      <rect x="30" y="70" width="166" height="14" rx="3" fill="#ffffff" />
      <rect x="30" y="90" width="130" height="10" rx="3" fill="#a1a1aa" />
      <rect x="30" y="114" width="88" height="24" rx="12" fill="#ea580c" />
      <rect x="49" y="123" width="50" height="6" rx="3" fill="#ffffff" />
      <rect x="30" y="156" width="86" height="114" rx="8" fill="#27272a" />
      <rect x="126" y="156" width="90" height="114" rx="8" fill="#27272a" />
      <rect x="40" y="168" width="66" height="62" rx="5" fill="#fed7aa" />
      <rect x="136" y="168" width="70" height="62" rx="5" fill="#bfdbfe" />
      <rect x="40" y="240" width="48" height="6" rx="3" fill="#f4f4f5" />
      <rect x="40" y="252" width="32" height="5" rx="2.5" fill="#fb923c" />
      <rect x="136" y="240" width="52" height="6" rx="3" fill="#f4f4f5" />
      <rect x="136" y="252" width="36" height="5" rx="2.5" fill="#60a5fa" />

      {/* Right Light Showcase Panel (Cart & Checkout Detail) */}
      <rect x="248" y="12" width="218" height="276" rx="12" fill="#ffffff" stroke="#fed7aa" />
      <rect x="266" y="34" width="84" height="8" rx="4" fill="#0f172a" />
      <rect x="398" y="32" width="50" height="12" rx="6" fill="#dcfce7" />
      <rect x="266" y="52" width="142" height="6" rx="3" fill="#94a3b8" />
      <rect x="266" y="74" width="182" height="66" rx="9" fill="#fff7ed" stroke="#fed7aa" />
      <rect x="278" y="85" width="46" height="44" rx="6" fill="#fb923c" />
      <rect x="336" y="89" width="86" height="8" rx="3" fill="#0f172a" />
      <rect x="336" y="104" width="58" height="6" rx="3" fill="#64748b" />
      <rect x="336" y="117" width="42" height="7" rx="3" fill="#ea580c" />
      <rect x="266" y="152" width="182" height="66" rx="9" fill="#f8fafc" stroke="#e2e8f0" />
      <rect x="278" y="163" width="46" height="44" rx="6" fill="#60a5fa" />
      <rect x="336" y="167" width="92" height="8" rx="3" fill="#0f172a" />
      <rect x="336" y="182" width="52" height="6" rx="3" fill="#64748b" />
      <rect x="336" y="195" width="46" height="7" rx="3" fill="#059669" />
      <rect x="266" y="236" width="182" height="34" rx="17" fill="#ea580c" />
      <rect x="322" y="250" width="70" height="6" rx="3" fill="#ffffff" />
    </svg>
  );
}

function UniversityDualMockup() {
  return (
    <svg
      viewBox="0 0 480 300"
      className="h-full w-full drop-shadow-md transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      role="img"
      aria-hidden="true"
    >
      {/* Left Portal Panel */}
      <rect x="14" y="12" width="218" height="276" rx="12" fill="#ffffff" stroke="#bfdbfe" />
      <rect x="14" y="12" width="218" height="60" rx="12" fill="#1d4ed8" />
      <rect x="30" y="28" width="94" height="8" rx="4" fill="#ffffff" />
      <rect x="30" y="44" width="132" height="6" rx="3" fill="#bfdbfe" />
      <rect x="30" y="88" width="88" height="52" rx="8" fill="#eff6ff" stroke="#dbeafe" />
      <rect x="128" y="88" width="88" height="52" rx="8" fill="#ecfdf5" stroke="#d1fae5" />
      <rect x="40" y="100" width="42" height="6" rx="3" fill="#3b82f6" />
      <rect x="40" y="114" width="52" height="12" rx="3" fill="#1e3a8a" />
      <rect x="138" y="100" width="42" height="6" rx="3" fill="#10b981" />
      <rect x="138" y="114" width="46" height="12" rx="3" fill="#065f46" />
      <rect x="30" y="154" width="186" height="116" rx="9" fill="#f8fafc" stroke="#e2e8f0" />
      <line x1="42" y1="186" x2="204" y2="186" stroke="#e2e8f0" />
      <line x1="42" y1="216" x2="204" y2="216" stroke="#e2e8f0" />
      <line x1="42" y1="246" x2="204" y2="246" stroke="#e2e8f0" />
      <rect x="44" y="166" width="72" height="8" rx="3" fill="#1e3a8a" />
      <rect x="44" y="196" width="96" height="7" rx="3" fill="#94a3b8" />
      <rect x="166" y="195" width="36" height="9" rx="4.5" fill="#dbeafe" />
      <rect x="44" y="226" width="84" height="7" rx="3" fill="#94a3b8" />
      <rect x="166" y="225" width="36" height="9" rx="4.5" fill="#d1fae5" />

      {/* Right Academic Record Panel */}
      <rect x="248" y="12" width="218" height="276" rx="12" fill="#0f172a" />
      <rect x="266" y="32" width="96" height="10" rx="4" fill="#ffffff" />
      <rect x="266" y="50" width="136" height="6" rx="3" fill="#60a5fa" />
      <rect x="266" y="76" width="182" height="44" rx="8" fill="#1e293b" />
      <rect x="280" y="90" width="88" height="7" rx="3" fill="#f8fafc" />
      <rect x="280" y="103" width="52" height="5" rx="2.5" fill="#94a3b8" />
      <circle cx="426" cy="98" r="8" fill="#2563eb" />
      <rect x="266" y="132" width="182" height="44" rx="8" fill="#1e293b" />
      <rect x="280" y="146" width="96" height="7" rx="3" fill="#f8fafc" />
      <rect x="280" y="159" width="60" height="5" rx="2.5" fill="#94a3b8" />
      <circle cx="426" cy="154" r="8" fill="#10b981" />
      <rect x="266" y="188" width="182" height="82" rx="9" fill="#172554" stroke="#1d4ed8" />
      <rect x="282" y="206" width="110" height="8" rx="3" fill="#34d399" />
      <rect x="282" y="224" width="146" height="6" rx="3" fill="#93c5fd" />
      <rect x="282" y="238" width="122" height="6" rx="3" fill="#60a5fa" opacity="0.7" />
    </svg>
  );
}

function WeatherDualMockup() {
  return (
    <svg
      viewBox="0 0 480 300"
      className="h-full w-full drop-shadow-md transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      role="img"
      aria-hidden="true"
    >
      {/* Left Sky-Navy Telemetry Card */}
      <rect x="14" y="12" width="218" height="276" rx="12" fill="#0c2340" />
      <circle cx="68" cy="72" r="24" fill="#fbbf24" />
      <circle cx="84" cy="84" r="14" fill="#e0f2fe" opacity="0.95" />
      <rect x="118" y="58" width="84" height="16" rx="4" fill="#ffffff" />
      <rect x="118" y="82" width="58" height="8" rx="3" fill="#7dd3fc" />
      <path
        d="M32 162 C66 128, 102 148, 136 122 C168 102, 192 132, 214 114"
        fill="none"
        stroke="#38bdf8"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <rect x="30" y="196" width="86" height="36" rx="8" fill="#16355c" />
      <rect x="128" y="196" width="86" height="36" rx="8" fill="#16355c" />
      <rect x="42" y="210" width="44" height="6" rx="3" fill="#7dd3fc" />
      <rect x="140" y="210" width="44" height="6" rx="3" fill="#34d399" />
      <rect x="30" y="242" width="86" height="32" rx="8" fill="#16355c" />
      <rect x="128" y="242" width="86" height="32" rx="8" fill="#16355c" />

      {/* Right Crisp Forecast Card */}
      <rect x="248" y="12" width="218" height="276" rx="12" fill="#ffffff" stroke="#bae6fd" />
      <rect x="266" y="34" width="98" height="10" rx="4" fill="#0c4a6e" />
      <rect x="266" y="52" width="64" height="6" rx="3" fill="#0284c7" />
      <rect x="266" y="76" width="182" height="40" rx="8" fill="#f0f9ff" stroke="#bae6fd" />
      <rect x="266" y="126" width="182" height="40" rx="8" fill="#f0fdf4" stroke="#bbf7d0" />
      <rect x="266" y="176" width="182" height="40" rx="8" fill="#fffbeb" stroke="#fde68a" />
      <rect x="266" y="226" width="182" height="40" rx="8" fill="#f0f9ff" stroke="#bae6fd" />
      <rect x="282" y="92" width="52" height="7" rx="3" fill="#0f172a" />
      <rect x="400" y="92" width="32" height="7" rx="3" fill="#0284c7" />
      <rect x="282" y="142" width="58" height="7" rx="3" fill="#0f172a" />
      <rect x="400" y="142" width="32" height="7" rx="3" fill="#059669" />
      <rect x="282" y="192" width="48" height="7" rx="3" fill="#0f172a" />
      <rect x="400" y="192" width="32" height="7" rx="3" fill="#d97706" />
      <rect x="282" y="242" width="62" height="7" rx="3" fill="#0f172a" />
      <rect x="400" y="242" width="32" height="7" rx="3" fill="#2563eb" />
    </svg>
  );
}

function GenericProjectFallback({ title, category }: { title: string; category: string }) {
  return (
    <div className="flex h-full w-full flex-col justify-between rounded-xl border border-blue-200/80 bg-white/95 p-7 shadow-sm dark:border-blue-900/50 dark:bg-[#0f172a]">
      <div className="flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
        <span>{category}</span>
        <Code2 className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
      </div>
      <div>
        <p className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
          {title}
        </p>
      </div>
    </div>
  );
}
