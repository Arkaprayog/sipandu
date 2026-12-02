import test from 'node:test';
import assert from 'node:assert/strict';
import { activateVerifiedTeamMember, registerSelfServiceMember } from './teamRegistration';

function fakeUser() {
  const calls: boolean[] = [];
  return {
    calls,
    user: { getIdToken: async (forceRefresh?: boolean) => { calls.push(Boolean(forceRefresh)); return 'firebase-id-token'; } } as never,
  };
}

test('verified member activation requires Worker to issue anggota role and refreshes token', async () => {
  const originalFetch = globalThis.fetch;
  const fake = fakeUser();
  const requests: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    requests.push(String(input));
    assert.equal(init?.method, 'POST');
    assert.match(String((init?.headers as Record<string, string>)?.Authorization), /^Bearer firebase-id-token$/);
    return new Response(JSON.stringify({ ok: true, status: 'active', role: 'anggota' }), { status: 200 });
  }) as typeof fetch;
  try {
    await activateVerifiedTeamMember(fake.user);
    assert.match(requests[0], /\/activate$/);
    assert.deepEqual(requests.length, 1);
    assert.deepEqual(fake.calls, [true, true]);
  } finally { globalThis.fetch = originalFetch; }
});

test('activation rejects a successful HTTP response that did not issue anggota role', async () => {
  const originalFetch = globalThis.fetch;
  const fake = fakeUser();
  globalThis.fetch = (async () => new Response(JSON.stringify({ ok: true, status: 'active' }), { status: 200 })) as typeof fetch;
  try {
    await assert.rejects(() => activateVerifiedTeamMember(fake.user), /belum mengaktifkan akun sebagai anggota/);
    assert.deepEqual(fake.calls, [true]);
  } finally { globalThis.fetch = originalFetch; }
});

test('activation failure automatically checks IAM and explains a missing role-update permission', async () => {
  const originalFetch = globalThis.fetch;
  const fake = fakeUser();
  const requests: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    requests.push(url);
    if (url.endsWith('/activate')) {
      return new Response(JSON.stringify({ ok: false, message: 'Firebase menolak pemberian peran anggota.' }), { status: 503 });
    }
    return new Response(JSON.stringify({
      ok: true,
      configurationReady: true,
      permissionCheckStatus: 'checked',
      roleUpdatePermission: false,
    }), { status: 200 });
  }) as typeof fetch;
  try {
    await assert.rejects(
      () => activateVerifiedTeamMember(fake.user),
      /belum memiliki izin IAM firebaseauth\.users\.update/,
    );
    assert.match(requests[0], /\/activate$/);
    assert.match(requests[1], /\/activation-diagnostics$/);
    assert.deepEqual(fake.calls, [true, true]);
  } finally { globalThis.fetch = originalFetch; }
});

test('activation diagnostics never convert an unavailable IAM check into successful activation', async () => {
  const originalFetch = globalThis.fetch;
  const fake = fakeUser();
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    if (String(input).endsWith('/activate')) {
      return new Response(JSON.stringify({ ok: false, message: 'Aktivasi gagal.' }), { status: 503 });
    }
    return new Response(JSON.stringify({
      ok: true,
      configurationReady: true,
      permissionCheckStatus: 'unavailable',
      roleUpdatePermission: null,
    }), { status: 200 });
  }) as typeof fetch;
  try {
    await assert.rejects(() => activateVerifiedTeamMember(fake.user), /belum dapat dipastikan/);
    assert.deepEqual(fake.calls, [true, true]);
  } finally { globalThis.fetch = originalFetch; }
});


test('self-service registration records a pending email using the authenticated Firebase identity', async () => {
  const originalFetch = globalThis.fetch;
  const fake = fakeUser();
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    requests.push({ url: String(input), init });
    return new Response(JSON.stringify({ ok: true, status: 'pending_email' }), { status: 202 });
  }) as typeof fetch;
  try {
    await registerSelfServiceMember(fake.user);
    assert.equal(requests.length, 1);
    assert.ok(requests[0].url.endsWith('/register'));
    assert.equal(requests[0].init?.method, 'POST');
    assert.equal(new Headers(requests[0].init?.headers).get('Authorization'), 'Bearer firebase-id-token');
    assert.deepEqual(JSON.parse(String(requests[0].init?.body)), {});
    assert.deepEqual(fake.calls, [true]);
  } finally { globalThis.fetch = originalFetch; }
});

test('self-service registration does not hide a Worker rejection', async () => {
  const originalFetch = globalThis.fetch;
  const fake = fakeUser();
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ ok: false, message: 'Akun dinonaktifkan.' }), { status: 403 })
  ) as typeof fetch;
  try {
    await registerSelfServiceMember(fake.user);
    assert.fail('Expected the Worker rejection to propagate.');
  } catch (error) {
    assert.match(error instanceof Error ? error.message : '', /Akun dinonaktifkan/);
    assert.deepEqual(fake.calls, [true]);
  } finally { globalThis.fetch = originalFetch; }
});
