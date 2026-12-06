import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { PGlite } from '@electric-sql/pglite';

const require = createRequire(import.meta.url);
const source = await readFile(new URL('../src/history-protection.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const exports = {};
runInNewContext(js, { exports, require, Promise });
const Migration = exports.HistoryProtection1795046400035;
const db = new PGlite();
const queryRunner = { query: async (sql) => (await db.query(sql)).rows };
const results = [];
const check = async (name, fn) => { await fn(); results.push(name); };
const parentDeleteBlocked = async (table, where) => {
  await assert.rejects(db.query(`DELETE FROM ${table} WHERE ${where}`), /violates foreign key constraint|foreign key constraint/i);
};

try {
  await db.exec(`
    CREATE SCHEMA clinical;
    CREATE TABLE clinical.records(id uuid PRIMARY KEY);
    CREATE TABLE clinical.access_log(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, record_id uuid REFERENCES clinical.records(id) ON DELETE CASCADE, slot_id uuid, actor uuid);
    CREATE TABLE contact_requests(id uuid PRIMARY KEY);
    CREATE TABLE contact_status_events(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, request_id uuid NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE);
    CREATE TABLE cancellation_requests(quote_id uuid PRIMARY KEY);
    CREATE TABLE cancellation_reviews(quote_id uuid PRIMARY KEY REFERENCES cancellation_requests(quote_id));
    CREATE TABLE refund_receipts(quote_id uuid PRIMARY KEY REFERENCES cancellation_reviews(quote_id) ON DELETE CASCADE);
    CREATE TABLE refund_inquiries(quote_id uuid PRIMARY KEY REFERENCES refund_receipts(quote_id) ON DELETE CASCADE);
    CREATE TABLE inquiry_replies(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, quote_id uuid NOT NULL REFERENCES refund_inquiries(quote_id) ON DELETE CASCADE, UNIQUE(quote_id,id));
    CREATE TABLE client_accounts(id uuid PRIMARY KEY);
    CREATE TABLE academy_enrolments(cohort uuid NOT NULL, client_id uuid REFERENCES client_accounts(id) ON DELETE CASCADE, PRIMARY KEY(cohort,client_id));
    CREATE TABLE academy_results(cohort uuid NOT NULL, client_id uuid NOT NULL, PRIMARY KEY(cohort,client_id), FOREIGN KEY(cohort,client_id) REFERENCES academy_enrolments(cohort,client_id) ON DELETE CASCADE);
  `);

  // Preflight the synthetic legacy schema before changing any constraints.
  const preflight = await db.query(`SELECT
    (SELECT count(*) FROM clinical.access_log x LEFT JOIN clinical.records p ON p.id=x.record_id WHERE x.record_id IS NOT NULL AND p.id IS NULL) +
    (SELECT count(*) FROM contact_status_events x LEFT JOIN contact_requests p ON p.id=x.request_id WHERE p.id IS NULL) +
    (SELECT count(*) FROM cancellation_reviews x LEFT JOIN cancellation_requests p USING(quote_id) WHERE p.quote_id IS NULL) +
    (SELECT count(*) FROM refund_receipts x LEFT JOIN cancellation_reviews p USING(quote_id) WHERE p.quote_id IS NULL) +
    (SELECT count(*) FROM refund_inquiries x LEFT JOIN refund_receipts p USING(quote_id) WHERE p.quote_id IS NULL) +
    (SELECT count(*) FROM inquiry_replies x LEFT JOIN refund_inquiries p USING(quote_id) WHERE p.quote_id IS NULL) +
    (SELECT count(*) FROM academy_enrolments x LEFT JOIN client_accounts p ON p.id=x.client_id WHERE x.client_id IS NOT NULL AND p.id IS NULL) +
    (SELECT count(*) FROM academy_results x LEFT JOIN academy_enrolments p USING(cohort,client_id) WHERE p.cohort IS NULL) AS orphan_count`);
  assert.equal(Number(preflight.rows[0].orphan_count), 0, 'synthetic starting schema contains no orphans');
  const version = (await db.query('SELECT version()')).rows[0].version;

  // Exercise the source migration against a synthetic schema with the original DDL actions.
  await new Migration().up(queryRunner);
  await check('migration up / stable FK actions', async () => {
    const rows = await db.query(`SELECT conname, confdeltype FROM pg_constraint WHERE conname IN (
      'clinical_access_log_record_id_history_fk','contact_status_events_request_history_fk',
      'cancellation_reviews_cancellation_history_fk','refund_receipts_review_history_fk',
      'refund_inquiries_receipt_history_fk','inquiry_replies_inquiry_history_fk',
      'academy_enrolments_client_history_fk','academy_results_enrolment_history_fk')`);
    assert.equal(rows.rows.length, 8);
    assert(rows.rows.every((row) => row.confdeltype === 'r'), 'all protected FKs use RESTRICT');
  });

  const id = '00000000-0000-4000-8000-000000000001';
  await db.query('INSERT INTO clinical.records VALUES($1)', [id]);
  await db.query('INSERT INTO clinical.access_log(record_id) VALUES($1)', [id]);
  await db.query('INSERT INTO contact_requests VALUES($1)', [id]);
  await db.query('INSERT INTO contact_status_events(request_id) VALUES($1)', [id]);
  await db.query('INSERT INTO cancellation_requests VALUES($1)', [id]);
  await db.query('INSERT INTO cancellation_reviews VALUES($1)', [id]);
  await db.query('INSERT INTO refund_receipts VALUES($1)', [id]);
  await db.query('INSERT INTO refund_inquiries VALUES($1)', [id]);
  await db.query('INSERT INTO inquiry_replies(quote_id) VALUES($1)', [id]);
  await db.query('INSERT INTO client_accounts VALUES($1)', [id]);
  await db.query('INSERT INTO academy_enrolments VALUES($1,$2)', [id, id]);
  await db.query('INSERT INTO academy_results VALUES($1,$2)', [id, id]);

  await check('clinical parent deletion is blocked; child remains', async () => {
    await parentDeleteBlocked('clinical.records', `id='${id}'`);
    assert.equal((await db.query('SELECT count(*)::int AS n FROM clinical.access_log')).rows[0].n, 1);
    await db.query('DELETE FROM clinical.access_log');
  });
  await check('contact parent deletion is blocked; event child may be deleted', async () => {
    await parentDeleteBlocked('contact_requests', `id='${id}'`);
    assert.equal((await db.query('SELECT count(*)::int AS n FROM contact_status_events')).rows[0].n, 1);
    await db.query('DELETE FROM contact_status_events');
  });
  await check('financial chain deletion blocked at every parent edge', async () => {
    for (const table of ['cancellation_requests','cancellation_reviews','refund_receipts','refund_inquiries']) {
      await parentDeleteBlocked(table, `quote_id='${id}'`);
    }
    assert.equal((await db.query('SELECT count(*)::int AS n FROM refund_receipts')).rows[0].n, 1);
    assert.equal((await db.query('SELECT count(*)::int AS n FROM refund_inquiries')).rows[0].n, 1);
    assert.equal((await db.query('SELECT count(*)::int AS n FROM inquiry_replies')).rows[0].n, 1);
    await db.query('DELETE FROM inquiry_replies');
    await db.query('DELETE FROM refund_inquiries');
    await db.query('DELETE FROM refund_receipts');
    await db.query('DELETE FROM cancellation_reviews');
    await db.query('DELETE FROM cancellation_requests');
  });
  await check('education enrollment/result parent deletion is blocked', async () => {
    await parentDeleteBlocked('client_accounts', `id='${id}'`);
    await parentDeleteBlocked('academy_enrolments', `cohort='${id}'`);
    assert.equal((await db.query('SELECT count(*)::int AS n FROM academy_results')).rows[0].n, 1);
    await db.query('DELETE FROM academy_results');
    await db.query('DELETE FROM academy_enrolments');
    await db.query('DELETE FROM client_accounts');
  });
  await check('duplicate and orphan references are rejected', async () => {
    await assert.rejects(db.query('INSERT INTO clinical.access_log(record_id) VALUES($1)', ['00000000-0000-4000-8000-000000000099']), /foreign key constraint/i);
    await assert.rejects(db.query('INSERT INTO contact_status_events(request_id) VALUES($1)', ['00000000-0000-4000-8000-000000000099']), /foreign key constraint/i);
    await assert.rejects(db.query('INSERT INTO academy_results VALUES($1,$2)', [id, '00000000-0000-4000-8000-000000000099']), /foreign key constraint/i);
    await assert.rejects(db.query('INSERT INTO clinical.records VALUES($1)', [id]), /duplicate key/i);
    // An event's nullable record_id remains nullable per original DDL; this is not an orphan check.
    await db.query('INSERT INTO clinical.access_log(record_id) VALUES(NULL)');
    await db.query('DELETE FROM clinical.access_log WHERE record_id IS NULL');
  });
  await check('forward-only rollback explicitly refuses destructive reversal', async () => {
    await assert.rejects(new Migration().down(queryRunner), /forward-only/);
  });
  console.log(JSON.stringify({ engine: 'PGlite (not native PostgreSQL)', version, tests: results, result: 'PASS' }, null, 2));
} finally {
  await db.close();
}
