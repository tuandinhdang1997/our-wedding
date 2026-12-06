import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export const ease = [0.22, 1, 0.36, 1] as const;

/** Hiện dần + trượt lên khi cuộn tới. Tự tắt chuyển động nếu người dùng bật "giảm chuyển động". */
export function Reveal({ children, delay = 0, className = '', y = 24 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Đường kẻ vàng mảnh với hình thoi nhỏ ở giữa. */
export function Divider({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center justify-center gap-3 text-gold ${className}`}>
      <span className="h-px w-14 bg-current opacity-60" />
      <span className="size-[7px] rotate-45 border border-current" />
      <span className="h-px w-14 bg-current opacity-60" />
    </div>
  );
}

const DEV = import.meta.env.DEV;

/** Hiển thị giá trị, hoặc [CẦN ĐIỀN: …] nếu còn trống. */
export function Fill({ v, label }: { v?: string; label: string }) {
  if (v && v.trim()) return <>{v}</>;
  return <span className={DEV ? 'missing missing-dev' : 'missing'}>[CẦN ĐIỀN: {label}]</span>;
}

export function SectionHeading({ eyebrow, title, children, dark = false }: { eyebrow: string; title: ReactNode; children?: ReactNode; dark?: boolean }) {
  return (
    <Reveal className="mx-auto max-w-2xl px-6 text-center">
      <p className={`eyebrow ${dark ? 'text-gold-light' : 'text-gold-deep'}`}>{eyebrow}</p>
      <h2 className="mt-3 font-serif text-[2.5rem] leading-[1.12] font-medium md:text-[3.25rem]">{title}</h2>
      <Divider className="mt-6" />
      {children && <div className={`mt-6 ${dark ? 'text-ivory-dark/80' : 'text-ink-soft'}`}>{children}</div>}
    </Reveal>
  );
}

/** Khung ảnh hình vòm với đường viền vàng chạy song song bên ngoài. */
export function ArchFrame({ children, className = '', frame = 'border-gold/60' }: { children: ReactNode; className?: string; frame?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div aria-hidden className={`arch pointer-events-none absolute -inset-2.5 border ${frame}`} />
      <div className="arch relative h-full w-full overflow-hidden">{children}</div>
    </div>
  );
}
