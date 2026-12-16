'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiRequestError } from '@/lib/api';
import { contactProfileSchema, profileSchema, zodErrors } from '@/lib/schemas';
import type { Profile } from '@/lib/types';
import { useToast } from './Toast';

export const emptyProfile = (): Profile => ({
  siteTitle: '', metaDescription: '',
  hero: { eyebrow: '', name: '', headline: '', tagline: '', primaryCtaLabel: 'View projects', secondaryCtaLabel: 'Download CV', tertiaryCtaLabel: 'Get in touch', image: null, stats: [] },
  about: '', projectCategories: [], cvUrl: '', cv: null,
  contact: { headline: '', blurb: '', location: '', fullAddress: '', email: '', image: null }, socials: [],
});

function mergeProfile(profile: Profile | null): Profile {
  const base = emptyProfile();
  if (!profile) return base;
  return {
    ...base,
    ...profile,
    cvUrl: profile.cvUrl ?? '',
    hero: { ...base.hero, ...profile.hero },
    contact: { ...base.contact, ...profile.contact },
    socials: profile.socials ?? [],
  };
}

/** Loads the singleton profile, validates and saves it as a whole or by section. */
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
      setProfile(mergeProfile(profile));
    } catch (e) { setError(e instanceof ApiRequestError ? e.message : 'Could not load the profile.'); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const patch = (fn: (p: Profile) => Profile) => setProfile((p) => (p ? fn(p) : p));

  async function submit<T>(schema: { safeParse: (v: unknown) => { success: true; data: T } | { success: false; error: Parameters<typeof zodErrors>[0] } }, value: unknown, endpoint: string) {
    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      const errs = zodErrors(parsed.error);
      setErrors(errs);
      const firstMsg = Object.values(errs)[0];
      toast.error(firstMsg ? `Fix the highlighted fields: ${firstMsg}` : 'Fix the highlighted fields and try again.');
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const { profile: saved } = await api.put<{ profile: Profile }>(endpoint, parsed.data);
      setProfile(mergeProfile(saved));
      toast.success('Changes saved');
    } catch (e) {
      if (e instanceof ApiRequestError) {
        setErrors(e.fieldErrors);
        const firstFieldErr = Object.values(e.fieldErrors)[0];
        toast.error(firstFieldErr ? `${e.message}: ${firstFieldErr}` : e.message);
      } else {
        toast.error('Could not save. Try again.');
      }
    } finally { setSaving(false); }
  }

  async function save() {
    if (!profile) return;
    await submit(profileSchema, profile, '/admin/profile');
  }

  async function saveContact() {
    if (!profile) return;
    await submit(contactProfileSchema, {
      cvUrl: profile.cvUrl ?? '',
      cv: profile.cv ?? null,
      contact: profile.contact,
      socials: profile.socials,
    }, '/admin/profile/contact');
  }

  return { profile, patch, error, errors, saving, save, saveContact, reload: load };
}
