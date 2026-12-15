'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiRequestError } from '@/lib/api';
import { profileSchema, zodErrors } from '@/lib/schemas';
import type { Profile } from '@/lib/types';
import { useToast } from './Toast';

export const emptyProfile = (): Profile => ({
  siteTitle: '', metaDescription: '',
  hero: { eyebrow: '', name: '', headline: '', tagline: '', primaryCtaLabel: 'View projects', secondaryCtaLabel: 'Download CV', tertiaryCtaLabel: 'Get in touch', image: null, stats: [] },
  about: '', projectCategories: [], cvUrl: '', cv: null,
  contact: { headline: '', blurb: '', location: '', email: '', image: null }, socials: [],
});

/** Loads the singleton profile, validates and saves it as a whole. */
export function useProfile() {
  const toast = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const { profile } = await api.get<{ profile: Profile | null }>('/admin/profile');
      const base = emptyProfile();
      setProfile(profile ? { ...base, ...profile, hero: { ...base.hero, ...profile.hero }, contact: { ...base.contact, ...profile.contact } } : base);
    } catch (e) { setError(e instanceof ApiRequestError ? e.message : 'Could not load the profile.'); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const patch = (fn: (p: Profile) => Profile) => setProfile((p) => (p ? fn(p) : p));

  async function save() {
    if (!profile) return;
    const parsed = profileSchema.safeParse(profile);
    if (!parsed.success) {
      const errs = zodErrors(parsed.error);
      setErrors(errs);
      toast.error('Fix the highlighted fields and try again.');
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const { profile: saved } = await api.put<{ profile: Profile }>('/admin/profile', profile);
      setProfile(saved);
      toast.success('Changes saved');
    } catch (e) {
      if (e instanceof ApiRequestError) { setErrors(e.fieldErrors); toast.error(e.message); }
      else toast.error('Could not save. Try again.');
    } finally { setSaving(false); }
  }
  return { profile, patch, error, errors, saving, save, reload: load };
}
