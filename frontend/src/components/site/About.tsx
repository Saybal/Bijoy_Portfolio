import { Section } from './Section';
import { paragraphs } from '@/lib/format';

export function About({ text }: { text: string }) {
  if (!text.trim()) return null;
  return (
    <Section id="about" title="About">
      <div className="max-w-[900px] space-y-5 text-[17px] leading-[1.75] text-ink md:text-[18px]">
        {paragraphs(text).map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </Section>
  );
}
