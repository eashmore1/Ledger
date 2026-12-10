// "Studying for another exam?" waitlist: choices are saved on the account,
// mirrored to examWaitlist/{uid}, and only readable/writable by their owner.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('./harness');

test('other-exam waitlist', async (t) => {
  if (!(await H.emulatorsUp())) return t.skip('Firebase emulators not running — see README "End-to-end tests"');
  await H.resetEmulators();
  const env = await H.launch();
  t.after(() => env.close());
  const A = await H.signUpAndOnboard(env, { name: 'Wanda Waitlist', email: 'wanda@example.com' });
  const a = A.page;
  await H.clearFirstRun(a);

  await t.test('picking exams saves them and writes the mirror doc', async () => {
    await a.evaluate(() => openExamWaitlist());
    await a.waitForSelector('#exam-waitlist-modal');
    await a.click('.wl-chip[data-exam="CFA"]');
    await a.click('.wl-chip[data-exam="Other"]');
    await a.fill('#wl-other', 'PMP');
    await a.click('#wl-save');
    await a.waitForSelector('#exam-waitlist-modal', { state: 'detached' });
    assert.deepEqual(await a.evaluate(() => S.examWaitlist), ['CFA', 'Other: PMP']);
    const doc = await a.evaluate(async (uid) => (await firebaseDb.collection('examWaitlist').doc(uid).get()).data(), A.uid);
    assert.deepEqual(doc.exams, ['CFA', 'Other: PMP']);
    assert.equal(doc.email, 'wanda@example.com');
  });

  await t.test('saving with nothing picked is refused', async () => {
    await a.evaluate(() => openExamWaitlist());
    await a.waitForSelector('#exam-waitlist-modal');
    for (const x of ['CFA', 'Other']) await a.click(`.wl-chip[data-exam="${x}"]`);
    await a.click('#wl-save');
    assert.equal(await a.locator('#exam-waitlist-modal').count(), 1);
    await a.evaluate(() => closeExamWaitlist());
  });

  await t.test("nobody else can read or write someone's entry", async () => {
    const B = await H.signUpAndOnboard(env, { name: 'Bob Other', email: 'bob2@example.com' });
    const denied = (fn, ...args) => B.page.evaluate(async ([src, a]) => { try { await (new Function('a', 'return (' + src + ')(...a)'))(a); return false; } catch (e) { return /permission/i.test(String(e)); } }, [fn.toString(), args]);
    assert.ok(await denied((uid) => firebaseDb.collection('examWaitlist').doc(uid).get(), A.uid), 'reading');
    assert.ok(await denied((uid) => firebaseDb.collection('examWaitlist').doc(uid).set({ exams: ['x'], createdAt: 1 }), A.uid), 'writing');
    assert.ok(await denied((uid) => firebaseDb.collection('examWaitlist').doc(uid).set({ exams: ['x'], extra: 1 }), B.uid), 'unknown field');
  });
  assert.deepEqual(H.appErrors(A), []);
});
