import { describe, expect, it } from 'vitest';
import { parseLinkedInUrl } from '../server/importers/linkedin';

describe('parseLinkedInUrl', () => {
  it('accepts linkedin.com and subdomains over http(s)', () => {
    expect(parseLinkedInUrl('https://www.linkedin.com/jobs/view/123')?.hostname).toBe('www.linkedin.com');
    expect(parseLinkedInUrl('https://linkedin.com/in/ada')?.hostname).toBe('linkedin.com');
    expect(parseLinkedInUrl('http://www.linkedin.com/in/ada')?.hostname).toBe('www.linkedin.com');
  });

  it('rejects lookalike and non-LinkedIn hosts', () => {
    expect(parseLinkedInUrl('https://linkedin.com.evil.example/in/ada')).toBeNull();
    expect(parseLinkedInUrl('https://evil.example/linkedin.com')).toBeNull();
    expect(parseLinkedInUrl('https://notlinkedin.com/in/ada')).toBeNull();
  });

  it('rejects non-http protocols and garbage', () => {
    expect(parseLinkedInUrl('javascript:alert(1)')).toBeNull();
    expect(parseLinkedInUrl('ftp://linkedin.com/file')).toBeNull();
    expect(parseLinkedInUrl('not a url')).toBeNull();
    expect(parseLinkedInUrl('')).toBeNull();
  });

  it('rejects credentials tricks that resolve to another host', () => {
    expect(parseLinkedInUrl('https://linkedin.com@evil.example/')).toBeNull();
  });
});
