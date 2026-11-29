import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getRoleDetails,
  normalizeMemberName,
  canonicalMemberKey,
  ROLE_RESPONSIBILITIES_BY_ID,
} from '../lib/roleResponsibilities.js';
import { getMembers } from '../lib/members.js';
import { MEMBERS } from '../lib/data.js';

describe('roleResponsibilities & Name Normalization (Phase 3 F1)', () => {
  it('normalizes member names with inconsistent whitespace and casing', () => {
    assert.equal(normalizeMemberName('  Austin   Joshua   M  '), 'austin joshua m');
    assert.equal(normalizeMemberName('AUSTIN JOSHUA M'), 'austin joshua m');
    assert.equal(normalizeMemberName('austin joshua m'), 'austin joshua m');
    assert.equal(normalizeMemberName(''), '');
    assert.equal(normalizeMemberName(null), '');
  });

  it('generates canonical keys handling initial punctuation', () => {
    assert.equal(canonicalMemberKey('Austin Joshua.M'), 'austin joshua m');
    assert.equal(canonicalMemberKey('Austin Joshua M.'), 'austin joshua m');
    assert.equal(canonicalMemberKey('Austin Joshua M'), 'austin joshua m');
  });

  it('preserves distinction between genuinely different members with similar names (Phase 4 V1)', () => {
    assert.notEqual(canonicalMemberKey('Aakash M'), canonicalMemberKey('Aakash K'));
    assert.notEqual(canonicalMemberKey('Austin Joshua M'), canonicalMemberKey('Austin Joshua'));
    assert.notEqual(canonicalMemberKey('Vijay Ragav'), canonicalMemberKey('Vijay'));
    assert.notEqual(canonicalMemberKey('Dr. S. Geetha'), canonicalMemberKey('Dr. Geetha'));

    // Verify all 29 bundled static members have unique canonical keys with 0 false collisions
    const seen = new Map();
    for (const m of MEMBERS) {
      const key = canonicalMemberKey(m.name);
      assert.equal(seen.has(key), false, `Collision between ${m.name} and ${seen.get(key)}`);
      seen.set(key, m.name);
    }
  });

  it('resolves role details by stable member ID', () => {
    const m1 = getRoleDetails('m1');
    assert.ok(m1);
    assert.equal(m1.team, 'Leadership');
    assert.match(m1.summary, /leadership/i);

    const m11 = getRoleDetails('m11');
    assert.ok(m11);
    assert.equal(m11.team, 'Technical Team');
    assert.match(m11.summary, /technical/i);
  });

  it('resolves role details by member name fallback with exact match', () => {
    const byName = getRoleDetails('Austin Joshua M');
    assert.ok(byName);
    assert.equal(byName.team, 'Leadership');
  });

  it('resolves role details with leading/trailing whitespace, multiple spaces, and varying case', () => {
    const padded = getRoleDetails('  austin   joshua   m  ');
    assert.ok(padded, 'Must resolve role details despite accidental whitespace');
    assert.equal(padded.team, 'Leadership');

    const uppercase = getRoleDetails('AUSTIN JOSHUA M');
    assert.ok(uppercase, 'Must resolve role details for uppercase name');
    assert.equal(uppercase.team, 'Leadership');

    const withDot = getRoleDetails('Austin Joshua.M');
    assert.ok(withDot, 'Must resolve role details with dot in initials');
    assert.equal(withDot.team, 'Leadership');
  });

  it('returns null for unknown IDs', () => {
    assert.equal(getRoleDetails('unknown-id-xyz'), null);
  });

  it('every bundled static member has valid role responsibilities', () => {
    for (const member of MEMBERS) {
      const details = getRoleDetails(member.id) || getRoleDetails(member.name);
      assert.ok(details, `Member ${member.id} (${member.name}) must have role responsibilities`);
      assert.ok(details.team, `Member ${member.id} must belong to a team`);
      assert.ok(details.summary, `Member ${member.id} must have a summary`);
    }
  });
});

describe('getMembers & Data Persistence (Phase 3 F2 & F5)', () => {
  it('returns non-empty array of hydrated members with display names intact', async () => {
    const members = await getMembers();
    assert.ok(Array.isArray(members));
    assert.ok(members.length > 0);

    const first = members[0];
    assert.ok(first.name);
    // Display name must preserve proper case and spacing (not lowercased or altered)
    assert.equal(first.name, 'Dr A Thilagavathy Vinoth');
    assert.ok(first.role);
    assert.ok(first.team);
    assert.ok(first.responsibilities);

    const austin = members.find((m) => m.name === 'Austin Joshua M');
    assert.ok(austin, 'Austin Joshua M must be present with pristine display name');
    assert.equal(austin.team, 'Leadership');
  });

  it('hydrates official core member posters and ensures assets exist', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const members = await getMembers();

    const withPosters = members.filter((m) => m.posterUrl);
    assert.equal(withPosters.length, 25, 'Exactly 25 core members must have official posters');

    for (const m of withPosters) {
      assert.match(m.posterUrl, /^\/team\/posters\/[a-z0-9-]+\.webp$/);
      const filePath = path.resolve('public', m.posterUrl.slice(1));
      assert.ok(fs.existsSync(filePath), `Poster file missing for ${m.name}: ${filePath}`);
    }
  });
});
