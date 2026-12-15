import type { Metadata } from 'next';
import { fetchPortfolio } from '@/lib/server-api';
import { getCvDownloadUrl } from '@/lib/cv';
import { Header } from '@/components/site/Header';
import { Hero } from '@/components/site/Hero';
import { About } from '@/components/site/About';
import { EducationSection } from '@/components/site/Education';
import { ExperienceSection } from '@/components/site/Experience';
import { ProjectsSection } from '@/components/site/Projects';
import { ThesisSection } from '@/components/site/Thesis';
import { SkillsSection } from '@/components/site/Skills';
import { ContactSection } from '@/components/site/Contact';
import { Footer } from '@/components/site/Footer';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await fetchPortfolio();
  const p = data?.profile;
  if (!p) return { title: 'Portfolio' };
  return {
    title: p.siteTitle || p.hero.name,
    description: p.metaDescription || undefined,
    openGraph: { title: p.siteTitle || p.hero.name, description: p.metaDescription || undefined, images: p.hero.image ? [p.hero.image.url] : undefined },
  };
}

export default async function HomePage() {
  const data = await fetchPortfolio();
  if (!data || !data.profile) {
    return (
      <main className="grid min-h-screen place-items-center px-6 text-center">
        <div className="max-w-md">
          <h1 className="font-display text-4xl font-bold uppercase text-ink">Portfolio unavailable</h1>
          <p className="mt-4 text-ink-soft">The content service did not respond or has no content yet. If this is a new install, start the API and run <code className="font-mono">npm run seed</code> in the backend folder.</p>
        </div>
      </main>
    );
  }
  const { profile, education, experience, projects, thesis, skills } = data;

  const links = [
    profile.about && { href: '#about', label: 'About' },
    education.length > 0 && { href: '#education', label: 'Education' },
    experience.length > 0 && { href: '#experience', label: 'Experience' },
    projects.length > 0 && { href: '#projects', label: 'Projects' },
    thesis.length > 0 && { href: '#research', label: 'Research' },
    skills.length > 0 && { href: '#skills', label: 'Skills' },
    { href: '#contact', label: 'Contact' },
  ].filter((l): l is { href: string; label: string } => Boolean(l));

  return (
    <>
      <Header name={profile.hero.name} avatar={profile.hero.image?.url} cvUrl={getCvDownloadUrl(profile) || undefined} cvLabel={profile.hero.secondaryCtaLabel} links={links} />
      <main>
        <Hero profile={profile} />
        <About text={profile.about} />
        <EducationSection items={education} />
        <ExperienceSection items={experience} />
        <ProjectsSection items={projects} categories={profile.projectCategories} />
        <ThesisSection items={thesis} />
        <SkillsSection items={skills} />
        <ContactSection profile={profile} />
      </main>
      <Footer profile={profile} />
    </>
  );
}
