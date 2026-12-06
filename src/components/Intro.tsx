import { Photo } from './Photo';
import { ArchFrame, Divider, Reveal } from './ui';

export function Intro() {
  return (
    <section id="loi-ngo" className="bg-ivory px-6 py-24 md:py-32">
      <div className="mx-auto grid max-w-5xl items-center gap-14 md:grid-cols-[1fr_minmax(0,360px)] md:gap-20">
        <Reveal className="text-center md:text-left">
          <p className="eyebrow text-gold-deep">Lời ngỏ</p>
          <blockquote className="mt-6 font-serif text-[1.9rem] leading-[1.3] text-ink italic md:text-[2.4rem]">
            “Yêu không phải là nhìn nhau, mà là cùng nhau nhìn về một hướng.”
          </blockquote>
          <p className="mt-3 text-sm text-ink-soft">— Antoine de Saint-Exupéry</p>
          <Divider className="mt-8 md:justify-start" />
          <div className="mt-8 space-y-4 text-ink-soft">
            <p>
              Sau những tháng ngày cùng nhau đi qua, chúng mình đã quyết định nắm tay nhau bước vào một hành trình mới — hành trình của
              một mái nhà chung.
            </p>
            <p>
              Thật hạnh phúc nếu ngày trọng đại ấy có sự hiện diện và lời chúc phúc của quý khách. Trân trọng kính mời quý khách đến chung
              vui cùng gia đình chúng tôi.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.15} className="mx-auto w-[min(76vw,360px)]">
          <ArchFrame className="aspect-[3/4.2] w-full">
            <Photo k="HAN00888" sizes="(min-width: 768px) 360px, 76vw" className="h-full w-full" position="50% 18%" />
          </ArchFrame>
        </Reveal>
      </div>
    </section>
  );
}
