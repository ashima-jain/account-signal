import { describe, expect, it } from 'vitest';
import { stripCitationMarkup } from './prose';

describe('stripCitationMarkup', () => {
  it('removes the citation tags Claude leaves in quoted spans', () => {
    expect(
      stripCitationMarkup(
        'Engineering Scale: VERY HIGH — <cite index="31-1">~3,100 engineers</cite> across 5 continents.'
      )
    ).toBe('Engineering Scale: VERY HIGH — ~3,100 engineers across 5 continents.');
  });

  it('removes an unclosed tag rather than leaving half of it on screen', () => {
    expect(stripCitationMarkup('<cite index="60-4,60-5">13 observability tools')).toBe(
      '13 observability tools'
    );
  });

  it('cleans strings anywhere in a nested structure and leaves other values alone', () => {
    const cleaned = stripCitationMarkup({
      evidence: [{ verbatim: '<cite index="3-1">Java, AWS</cite>', confidential: false }],
      count: 2,
      domain: undefined,
    });

    expect(cleaned).toEqual({
      evidence: [{ verbatim: 'Java, AWS', confidential: false }],
      count: 2,
      domain: undefined,
    });
  });

  it('leaves ordinary prose untouched', () => {
    const text = 'They run a polyrepo of ~400 services and want the migration done by Q3.';
    expect(stripCitationMarkup(text)).toBe(text);
  });
});
