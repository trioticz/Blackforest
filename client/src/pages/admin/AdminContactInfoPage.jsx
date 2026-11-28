import React, { useState, useEffect, useCallback } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Save,
  Send,
  Building,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { pageSectionService, settingsService } from '../../services/allServices';
import { useToast } from '../../context/ToastContext';

export default function AdminContactInfoPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const [form, setForm] = useState({
    headline: 'Get in Touch With Our Specialists',
    subheadline: 'Whether you have a specific destination in mind or need inspiration, we are here to help.',
    office_hours: 'Monday – Saturday: 9:30 AM – 7:00 PM (IST)',
    bengaluru_title: 'Bengaluru Office',
    bengaluru_address: '737, 3rd Floor, Kheny Plaza CMH Main Road, 2nd Cross Rd, Indiranagar, Bengaluru 560038',
    bengaluru_phone: '+91 97429 77700',
    bengaluru_email: 'info@blackforestholidays.com',
    coimbatore_title: 'Coimbatore Head Office',
    coimbatore_address: '76, 1st Floor, 8th Street, Crosscut Road, Gandhipuram, Coimbatore 641012',
    coimbatore_phone: '+91 97428 77700',
    coimbatore_email: 'booking@blackforestholidays.com',
    whatsapp: '+91 9742877700 / 9742977700'
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [heroRes, officesRes, settingsRes] = await Promise.allSettled([
        pageSectionService.getByKey('contact.hero', { preview: 'true' }),
        pageSectionService.getByKey('contact.offices', { preview: 'true' }),
        settingsService.get()
      ]);

      let nextForm = { ...form };

      if (heroRes.status === 'fulfilled' && heroRes.value?.data) {
        const c = heroRes.value.data.active_content || heroRes.value.data.content || {};
        if (c.headline) nextForm.headline = c.headline;
        if (c.subheadline) nextForm.subheadline = c.subheadline;
        if (c.office_hours) nextForm.office_hours = c.office_hours;
      }

      if (officesRes.status === 'fulfilled' && officesRes.value?.data) {
        const c = officesRes.value.data.active_content || officesRes.value.data.content || {};
        if (c.bengaluru_title) nextForm.bengaluru_title = c.bengaluru_title;
        if (c.bengaluru_address) nextForm.bengaluru_address = c.bengaluru_address;
        if (c.bengaluru_phone) nextForm.bengaluru_phone = c.bengaluru_phone;
        if (c.bengaluru_email) nextForm.bengaluru_email = c.bengaluru_email;
        if (c.coimbatore_title) nextForm.coimbatore_title = c.coimbatore_title;
        if (c.coimbatore_address) nextForm.coimbatore_address = c.coimbatore_address;
        if (c.coimbatore_phone) nextForm.coimbatore_phone = c.coimbatore_phone;
        if (c.coimbatore_email) nextForm.coimbatore_email = c.coimbatore_email;
      }

      if (settingsRes.status === 'fulfilled' && settingsRes.value?.data) {
        const s = settingsRes.value.data;
        if (s.whatsapp) nextForm.whatsapp = s.whatsapp;
        const cfg = s.contactConfig || s.socialLinks?.contactConfig;
        if (cfg && typeof cfg === 'object') {
          if (cfg.headline) nextForm.headline = cfg.headline;
          if (cfg.subheadline) nextForm.subheadline = cfg.subheadline;
          if (cfg.office_hours) nextForm.office_hours = cfg.office_hours;
          if (cfg.whatsapp) nextForm.whatsapp = cfg.whatsapp;
          if (cfg.bengaluru_title) nextForm.bengaluru_title = cfg.bengaluru_title;
          if (cfg.bengaluru_address) nextForm.bengaluru_address = cfg.bengaluru_address;
          if (cfg.bengaluru_phone) nextForm.bengaluru_phone = cfg.bengaluru_phone;
          if (cfg.bengaluru_email) nextForm.bengaluru_email = cfg.bengaluru_email;
          if (cfg.coimbatore_title) nextForm.coimbatore_title = cfg.coimbatore_title;
          if (cfg.coimbatore_address) nextForm.coimbatore_address = cfg.coimbatore_address;
          if (cfg.coimbatore_phone) nextForm.coimbatore_phone = cfg.coimbatore_phone;
          if (cfg.coimbatore_email) nextForm.coimbatore_email = cfg.coimbatore_email;
        } else if (s.phone) {
          if (s.phone.includes('/')) {
            const parts = s.phone.split('/').map((p) => p.trim());
            if (parts[0]) nextForm.bengaluru_phone = parts[0];
            if (parts[1]) nextForm.coimbatore_phone = parts[1];
          } else {
            nextForm.bengaluru_phone = s.phone;
          }
        }
      }

      setForm(nextForm);
      setHasUnsavedChanges(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  };

  const handleSaveDraft = async () => {
    try {
      setSaving(true);
      await Promise.allSettled([
        pageSectionService.saveDraft('contact.hero', {
          content: {
            headline: form.headline,
            subheadline: form.subheadline,
            office_hours: form.office_hours
          }
        }),
        pageSectionService.saveDraft('contact.offices', {
          content: {
            bengaluru_title: form.bengaluru_title,
            bengaluru_address: form.bengaluru_address,
            bengaluru_phone: form.bengaluru_phone,
            bengaluru_email: form.bengaluru_email,
            coimbatore_title: form.coimbatore_title,
            coimbatore_address: form.coimbatore_address,
            coimbatore_phone: form.coimbatore_phone,
            coimbatore_email: form.coimbatore_email
          }
        })
      ]);
      showToast('Contact info drafts saved!', 'success');
      setHasUnsavedChanges(false);
      fetchData();
    } catch (err) {
      showToast('Failed to save draft', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    try {
      setSaving(true);
      const contactConfig = {
        headline: form.headline,
        subheadline: form.subheadline,
        office_hours: form.office_hours,
        whatsapp: form.whatsapp,
        bengaluru_title: form.bengaluru_title,
        bengaluru_address: form.bengaluru_address,
        bengaluru_phone: form.bengaluru_phone,
        bengaluru_email: form.bengaluru_email,
        coimbatore_title: form.coimbatore_title,
        coimbatore_address: form.coimbatore_address,
        coimbatore_phone: form.coimbatore_phone,
        coimbatore_email: form.coimbatore_email
      };

      // 1. Direct update to MySQL Settings API (Always live & persistent on Render)
      try {
        const curSettingsRes = await settingsService.get();
        const curSocial = curSettingsRes?.data?.socialLinks || {};
        await settingsService.update({
          phone: `${form.bengaluru_phone} / ${form.coimbatore_phone}`,
          whatsapp: form.whatsapp,
          email: `${form.bengaluru_email} / ${form.coimbatore_email}`,
          address: form.coimbatore_address,
          contactConfig,
          socialLinks: {
            ...(typeof curSocial === 'object' ? curSocial : {}),
            contactConfig
          }
        });
      } catch (sErr) {
        console.warn('Settings update failed:', sErr);
      }

      // 2. Publish to pageSectionService (DB + local cache)
      try {
        await Promise.allSettled([
          pageSectionService.publish('contact.hero', {
            content: {
              headline: form.headline,
              subheadline: form.subheadline,
              office_hours: form.office_hours
            }
          }),
          pageSectionService.publish('contact.offices', {
            content: contactConfig
          })
        ]);
      } catch (pErr) {
        console.warn('Page section publish failed:', pErr);
      }

      // 3. Dispatch broadcast event for instantaneous in-memory sync across open tabs
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('bf_content_updated', {
            detail: { key: 'contact.offices', action: 'publish', content: contactConfig }
          })
        );
      }

      setHasUnsavedChanges(false);
      showToast('Contact information published live! Synced across all frontend pages.', 'success');
      await fetchData();
    } catch (err) {
      showToast('Failed to publish: ' + (err.message || 'Error'), 'error');
    } finally {
      setSaving(false);
    }
  };

  // Keyboard shortcut Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handlePublish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [form]);

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl pb-24">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold tracking-widest text-emerald-600 uppercase font-mono">
              Website CMS
            </span>
            <span className="text-zinc-300">•</span>
            <span className="text-xs font-medium text-zinc-500">Contact & Locations</span>
            {hasUnsavedChanges && (
              <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 animate-pulse">
                Unsaved Changes
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 tracking-tight">
            Contact Information & Branches
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Manage telephone lines, WhatsApp number, official email addresses, office locations, and working hours.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            title="Reload from server"
            className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg border border-zinc-200 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleSaveDraft}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 active:scale-95 text-white text-xs font-semibold cursor-pointer transition-all shadow-xs disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            onClick={handlePublish}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all shadow-xs disabled:opacity-50"
          >
            {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>Publish Live</span>
          </button>
        </div>
      </div>

      {/* General Contact & Working Hours */}
      <div className="bg-white rounded-xl border border-zinc-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-zinc-900 border-b border-zinc-100 pb-2">
          General Contact & Working Hours
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-700">Contact Page Main Heading</label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => updateField('headline', e.target.value)}
              placeholder="e.g. Get in Touch With Our Specialists"
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-700">Official WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsapp}
              onChange={(e) => updateField('whatsapp', e.target.value)}
              placeholder="e.g. +91 9742877700 / 9742977700"
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-zinc-700">Business Operating Hours</label>
            <input
              type="text"
              value={form.office_hours}
              onChange={(e) => updateField('office_hours', e.target.value)}
              placeholder="e.g. Monday – Saturday: 9:30 AM – 7:00 PM (IST)"
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Branch 1: Bengaluru */}
      <div className="bg-white rounded-xl border border-zinc-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-zinc-100 pb-2">
          <Building className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-zinc-900">Branch Office 1: Bengaluru</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-700">Branch Title</label>
            <input
              type="text"
              value={form.bengaluru_title}
              onChange={(e) => updateField('bengaluru_title', e.target.value)}
              placeholder="Bengaluru Office"
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700">Phone</label>
            <input
              type="text"
              value={form.bengaluru_phone}
              onChange={(e) => updateField('bengaluru_phone', e.target.value)}
              placeholder="+91 97429 77700"
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700">Email</label>
            <input
              type="text"
              value={form.bengaluru_email}
              onChange={(e) => updateField('bengaluru_email', e.target.value)}
              placeholder="info@blackforestholidays.com"
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-zinc-700">Full Address</label>
            <textarea
              rows={2}
              value={form.bengaluru_address}
              onChange={(e) => updateField('bengaluru_address', e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Branch 2: Coimbatore */}
      <div className="bg-white rounded-xl border border-zinc-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-zinc-100 pb-2">
          <Building className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-zinc-900">Head Office 2: Coimbatore</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-700">Branch Title</label>
            <input
              type="text"
              value={form.coimbatore_title}
              onChange={(e) => updateField('coimbatore_title', e.target.value)}
              placeholder="Coimbatore Head Office"
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700">Phone</label>
            <input
              type="text"
              value={form.coimbatore_phone}
              onChange={(e) => updateField('coimbatore_phone', e.target.value)}
              placeholder="+91 97428 77700"
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700">Email</label>
            <input
              type="text"
              value={form.coimbatore_email}
              onChange={(e) => updateField('coimbatore_email', e.target.value)}
              placeholder="booking@blackforestholidays.com"
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-zinc-700">Full Address</label>
            <textarea
              rows={2}
              value={form.coimbatore_address}
              onChange={(e) => updateField('coimbatore_address', e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-4 z-30 bg-white/95 backdrop-blur-md border border-zinc-200 shadow-xl rounded-xl p-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="text-[11px] font-mono text-zinc-400 hidden sm:inline">
            Press <kbd className="px-1.5 py-0.5 bg-zinc-100 rounded border border-zinc-300 font-semibold text-zinc-700">Ctrl+S</kbd> to publish anytime
          </span>
          {hasUnsavedChanges && (
            <span className="text-amber-600 font-medium text-xs flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              Unpublished edits pending
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold transition-colors disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors disabled:opacity-50"
          >
            {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>Publish Live to Website</span>
          </button>
        </div>
      </div>
    </div>
  );
}
