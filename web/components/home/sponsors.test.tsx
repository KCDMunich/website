import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';

import * as sponsorData from '@/lib/sponsors-data';
import { Sponsors } from './sponsors';

vi.mock('@/components/layout/motion-reveal', () => ({
  MotionReveal: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

afterEach(() => vi.restoreAllMocks());

describe('sponsorship recruitment actions', () => {
  it('links registration to the sponsorship interest form', () => {
    const html = renderToStaticMarkup(<Sponsors phase="recruiting" />);
    const registration = html
      .match(/<a\b[^>]*>[\s\S]*?<\/a>/g)
      ?.find((anchor) => anchor.includes('Register your interest'));

    expect(registration).toContain(
      'href="https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=EVFQHa0mRkyin1PO2FIGseXQWc__D_lCoEO4Cu0Nb2NUNUQyT1E2WFFHNTFOUDE1RzFMUU8ySVNUVCQlQCN0PWcu"'
    );
    expect(registration).toContain('target="_blank"');
    expect(registration).toContain('rel="noopener noreferrer"');
  });

  it('puts the prospectus before registration and keeps email contact inline', () => {
    const html = renderToStaticMarkup(<Sponsors phase="recruiting" />);
    const anchors = html.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) ?? [];
    const prospectus = anchors.find((anchor) => anchor.includes('Sponsor prospectus'));
    const idea = anchors.find((anchor) => anchor.includes('Share your idea'));
    const ideaParagraph = html
      .match(/<p\b[^>]*>[\s\S]*?<\/p>/g)
      ?.find((paragraph) => paragraph.includes('Have a partnership idea?'));

    expect(html.indexOf('Sponsor prospectus')).toBeLessThan(
      html.indexOf('Register your interest')
    );
    expect(prospectus).toContain(
      'href="https://cloudnativebayern.sharepoint.com/:p:/s/CNSMunich/cQryFtiRKWJbTrXPaQ03rPkoEgUBTQSLJTEF72ArtKQEnqB3DA"'
    );
    expect(idea).toContain(
      'href="mailto:team@cloudnativesummit.de?subject=CNS%20Munich%202027%20sponsorship%20interest"'
    );
    expect(idea).toMatch(/<svg\b[^>]*aria-hidden="true"/);
    expect(idea).not.toContain('role="button"');
    expect(ideaParagraph).toContain(idea);
  });
});

describe('sponsor edition display', () => {
  it.each(['recruiting', 'closed'] as const)(
    'keeps an empty 2027 list hidden and the archive visible in %s mode',
    (phase) => {
      const getSponsors = sponsorData.getSponsorsForEdition;
      vi.spyOn(sponsorData, 'getSponsorsForEdition').mockImplementation((edition) =>
        edition === 2027 ? [] : getSponsors(edition)
      );

      const html = renderToStaticMarkup(<Sponsors phase={phase} />);

      expect(html).toContain('id="sponsors"');
      expect(html).toContain('id="sponsors-2026-title"');
      expect(html).toContain('2026 partners');
      expect(html).toContain('aria-label="Broadcom"');
      expect(html).not.toContain('sponsors-2027-title');
      expect(html).not.toContain('2027 partners');
      expect(html).not.toContain('>Bronze<');
      expect(html).not.toContain('>Evening Event<');
      expect(html.includes('Help shape the next CNS Munich')).toBe(phase === 'recruiting');
      expect(html.includes('Sponsor prospectus')).toBe(phase === 'recruiting');
      expect(html.includes('Register your interest')).toBe(phase === 'recruiting');
      expect(html.includes('Share your idea')).toBe(phase === 'recruiting');
      if (phase === 'recruiting') {
        expect(html.indexOf('Sponsor prospectus')).toBeLessThan(
          html.indexOf('id="sponsors-2026-title"')
        );
      }
    }
  );

  it.each(['recruiting', 'closed'] as const)(
    'shows confirmed upcoming partners separately from the archive in %s mode',
    (phase) => {
      const html = renderToStaticMarkup(<Sponsors phase={phase} />);
      const [, upcoming, archive] = html.split('<div role="group"');

      expect(upcoming).toContain('id="sponsors-2027-title"');
      expect(upcoming).toContain('2027 partners');
      expect(upcoming).toContain('>Gold<');
      expect(upcoming).toContain('>Evening Event<');
      expect(upcoming).toContain('>Community &amp; Media Partners<');
      expect(upcoming).toContain('>Organizers<');
      expect(upcoming).toContain('aria-label="APE Factory"');
      expect(upcoming).toContain('aria-label="GermanTechJobs"');
      expect(upcoming).toContain('aria-label="JetBrains"');
      expect(upcoming).toContain('src="/icons-src/jetbrains.png"');
      expect(upcoming).toContain('src="/icons-src/apefactory.png"');
      expect(upcoming).not.toContain('/_next/image');
      expect(upcoming).toContain('aria-label="Liquid Reply"');
      expect(upcoming).toContain('aria-label="white duck GmbH"');
      expect(upcoming).not.toContain('aria-label="Broadcom"');
      expect(archive).toContain('id="sponsors-2026-title"');
      expect(archive).toContain('<h3 id="sponsors-2026-title"');
      expect(archive).toContain('2026 partners');
      expect(archive).toContain('alt="Broadcom"');
      expect(archive).toContain('src="/icons-src/apefactory.png"');
      expect(archive).not.toContain('/_next/image');
      expect(archive).not.toContain('<a ');
      expect(archive).not.toContain('>Platinum<');
      expect(archive).not.toContain('>Organizers<');
      expect(archive.match(/alt="Eon"/g)).toHaveLength(1);
      expect(html.includes('Help shape the next CNS Munich')).toBe(phase === 'recruiting');
      expect(html.includes('Sponsor prospectus')).toBe(phase === 'recruiting');
      expect(html.includes('Register your interest')).toBe(phase === 'recruiting');
      expect(html.includes('Share your idea')).toBe(phase === 'recruiting');
      if (phase === 'recruiting') {
        expect(html.indexOf('Sponsor prospectus')).toBeLessThan(
          html.indexOf('id="sponsors-2027-title"')
        );
      }
    }
  );
});
