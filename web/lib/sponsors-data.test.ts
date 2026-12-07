import { describe, expect, it } from 'vitest';

import { getSponsorsForEdition, sponsorsByEdition } from './sponsors-data';

describe('sponsors by edition', () => {
  it('keeps the 2026 archive separate from confirmed 2027 partners', () => {
    const archive = getSponsorsForEdition(2026);
    const upcoming = getSponsorsForEdition(2027);

    expect(archive).toHaveLength(19);
    expect(archive).toContainEqual(expect.objectContaining({ name: 'Broadcom', tier: 'platinum' }));
    expect(upcoming).toEqual([
      expect.objectContaining({ name: 'APE Factory', tier: 'gold' }),
      expect.objectContaining({ name: 'APE Factory', tier: 'evening' }),
      expect.objectContaining({ name: 'GermanTechJobs', tier: 'partner' }),
      expect.objectContaining({ name: 'JetBrains', tier: 'partner' }),
      expect.objectContaining({ name: 'Liquid Reply', tier: 'organizer' }),
      expect.objectContaining({ name: 'white duck GmbH', tier: 'organizer' }),
    ]);
  });

  it('sorts each edition by name without mutating its configuration', () => {
    const original = [...sponsorsByEdition[2026]!];
    const sorted = getSponsorsForEdition(2026);

    expect(sorted).toEqual([...original].sort((a, b) =>
      a.name.toLowerCase().localeCompare(b.name.toLowerCase())
    ));
    expect(sponsorsByEdition[2026]).toEqual(original);
    expect(sorted).not.toBe(sponsorsByEdition[2026]);
  });

  it('rejects missing editions rather than reusing the archive', () => {
    expect(() => getSponsorsForEdition(2028)).toThrow(
      'Missing sponsor configuration for edition 2028.'
    );
  });
});
