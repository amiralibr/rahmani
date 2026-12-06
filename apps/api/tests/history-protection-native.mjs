import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { HistoryProtection1795046400035 } from '../dist/history-protection.js';

const require = createRequire(import.meta.url);
const { ContactModule } = require('../dist/contact.js');
const { Client } = require('pg');
const host = process.env.PGHOST || '127.0.0.1';
const port = Number(process.env.PGPORT);
const user = process.env.PGUSER;
const password = process.env.PGPASSWORD;
const suffix = `${process.pid}_${Date.now()}`;
const fullDb = `history_full_${suffix}`;
const orphanDb = `history_orphan_${suffix}`;
const rollbackDb = `history_rollback_${suffix}`;
const results = [];
const admin = async (database = 'postgres') => {
  const c = new Client({ host, port, user, password, database });
  await c.connect();
  return c;
};
const createDb = async (name) => { const c=await admin(); try { await c.query(`CREATE DATABASE "${name}"`); } finally { await c.end(); } };
const dropDb = async (name) => { const c=await admin(); try { await c.query('SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname=$1 AND pid<>pg_backend_pid()', [name]); await c.query(`DROP DATABASE IF EXISTS "${name}"`); } finally { await c.end(); } };
const configure = (database) => { process.env.PGHOST=host; process.env.PGPORT=String(port); process.env.PGDATABASE=database; process.env.PGUSER=user; process.env.PGPASSWORD=password; };
const syntheticSchema = async (database, orphan = false) => {
  const c=await admin(database);
  try {
    await c.query(`CREATE SCHEMA clinical;
      CREATE TABLE clinical.records(id uuid PRIMARY KEY);
      CREATE TABLE clinical.access_log(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, record_id uuid REFERENCES clinical.records(id) ON DELETE CASCADE, slot_id uuid, actor uuid);
      CREATE TABLE contact_requests(id uuid PRIMARY KEY);
      CREATE TABLE contact_status_events(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, request_id uuid NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE);
      CREATE TABLE cancellation_requests(quote_id uuid PRIMARY KEY);
      CREATE TABLE cancellation_reviews(quote_id uuid PRIMARY KEY REFERENCES cancellation_requests(quote_id));
      CREATE TABLE refund_receipts(quote_id uuid PRIMARY KEY REFERENCES cancellation_reviews(quote_id) ON DELETE CASCADE);
      CREATE TABLE refund_inquiries(quote_id uuid PRIMARY KEY REFERENCES refund_receipts(quote_id) ON DELETE CASCADE);
      CREATE TABLE inquiry_replies(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, quote_id uuid NOT NULL REFERENCES refund_inquiries(quote_id) ON DELETE CASCADE);
      CREATE TABLE client_accounts(id uuid PRIMARY KEY);
      CREATE TABLE academy_enrolments(cohort uuid NOT NULL, client_id uuid REFERENCES client_accounts(id) ON DELETE CASCADE, PRIMARY KEY(cohort,client_id));
      CREATE TABLE academy_results(cohort uuid NOT NULL, client_id uuid NOT NULL, PRIMARY KEY(cohort,client_id), FOREIGN KEY(cohort,client_id) REFERENCES academy_enrolments(cohort,client_id) ON DELETE CASCADE);`);
    if (orphan) {
      await c.query('ALTER TABLE clinical.access_log DROP CONSTRAINT access_log_record_id_fkey');
      await c.query("INSERT INTO clinical.access_log(record_id) VALUES('00000000-0000-4000-8000-000000000099')");
    }
  } finally { await c.end(); }
};
const source = (database, migrations) => new DataSource({ type:'postgres', host, port, username:user, password, database, synchronize:false, migrations, migrationsTableName:'migrations', migrationsTransactionMode:'all' });
const probeName = 'HistoryProtectionRollbackProbe1795046400999';
class HistoryProtectionRollbackProbe1795046400999 {
  name = probeName;
  async up(q) { await new HistoryProtection1795046400035().up(q); throw new Error('synthetic failure after migration DDL'); }
  async down() { throw new Error('not used'); }
}

try {
  // Isolated database: boot the actual Nest module/DataSource, which has the production migration list and migrationsRun=true.
  await createDb(fullDb);
  configure(fullDb);
  const app = await NestFactory.createApplicationContext(ContactModule, { logger: false });
  const ds = app.get(DataSource);
  try {
    const applied = await ds.query("SELECT name FROM migrations WHERE name='HistoryProtection1795046400035'");
    assert.equal(applied.length, 1, 'startup runner records the history migration');
    const fk = await ds.query(`SELECT conname, confdeltype FROM pg_constraint WHERE conname IN ('clinical_access_log_record_id_history_fk','contact_status_events_request_history_fk','cancellation_reviews_cancellation_history_fk','refund_receipts_review_history_fk','refund_inquiries_receipt_history_fk','inquiry_replies_inquiry_history_fk','academy_enrolments_client_history_fk','academy_results_enrolment_history_fk')`);
    assert.equal(fk.length, 8);
    assert(fk.every(x => x.confdeltype === 'r'));
    const rerun = await ds.runMigrations({ transaction: 'all' });
    assert.equal(rerun.length, 0, 'second runner invocation skips recorded migration');
    await assert.rejects(ds.undoLastMigration(), /forward-only/);
    assert.equal((await ds.query("SELECT count(*)::int AS n FROM migrations WHERE name='HistoryProtection1795046400035'"))[0].n, 1, 'failed undo leaves migration recorded');
    results.push('full project migration chain via Nest/TypeORM startup runner; registration recorded; rerun skipped; undo rejected and row retained');
  } finally { await app.close(); }

  // Orphan preflight through TypeORM runner must fail without any constraint changes.
  await createDb(orphanDb); await syntheticSchema(orphanDb, true);
  const orphanDs = source(orphanDb, [HistoryProtection1795046400035]); await orphanDs.initialize();
  try {
    await assert.rejects(orphanDs.runMigrations({ transaction:'all' }), /orphan rows exist/);
    const state = await orphanDs.query("SELECT conname,confdeltype FROM pg_constraint WHERE conname IN ('contact_status_events_request_id_fkey','refund_receipts_quote_id_fkey')");
    assert.equal(state.length, 2); assert(state.every(x => x.confdeltype === 'c'));
    assert.equal((await orphanDs.query("SELECT count(*)::int AS n FROM migrations"))[0].n, 0);
    results.push('orphan fixture: runner failed preflight; schema and migration history unchanged');
  } finally { await orphanDs.destroy(); }

  // Force an error after all ALTERs: transaction mode all must restore original FK definitions and omit migration record.
  await createDb(rollbackDb); await syntheticSchema(rollbackDb, false);
  const rollbackDs = source(rollbackDb, [HistoryProtectionRollbackProbe1795046400999]); await rollbackDs.initialize();
  try {
    await assert.rejects(rollbackDs.runMigrations({ transaction:'all' }), /synthetic failure after migration DDL/);
    const state = await rollbackDs.query("SELECT conname,confdeltype FROM pg_constraint WHERE conname IN ('access_log_record_id_fkey','contact_status_events_request_id_fkey','cancellation_reviews_quote_id_fkey','refund_receipts_quote_id_fkey','refund_inquiries_quote_id_fkey','inquiry_replies_quote_id_fkey','academy_enrolments_client_id_fkey','academy_results_cohort_client_id_fkey')");
    assert.equal(state.length, 8);
    const originalDeleteActions = new Map([
      ['access_log_record_id_fkey','c'], ['contact_status_events_request_id_fkey','c'],
      ['cancellation_reviews_quote_id_fkey','a'], ['refund_receipts_quote_id_fkey','c'],
      ['refund_inquiries_quote_id_fkey','c'], ['inquiry_replies_quote_id_fkey','c'],
      ['academy_enrolments_client_id_fkey','c'], ['academy_results_cohort_client_id_fkey','c'],
    ]);
    assert(state.every(x => originalDeleteActions.get(x.conname) === x.confdeltype), 'rollback restored every original FK action');
    assert.equal((await rollbackDs.query('SELECT count(*)::int AS n FROM migrations'))[0].n, 0);
    results.push('forced post-DDL failure: transaction rolled back all 8 FK changes and migration history');
  } finally { await rollbackDs.destroy(); }

  // Apply the real migration through TypeORM on an isolated legacy-shaped schema and exercise all protected edges.
  const behaviorDs = source(rollbackDb, [HistoryProtection1795046400035]); await behaviorDs.initialize();
  try {
    const ran = await behaviorDs.runMigrations({ transaction:'all' });
    assert.equal(ran.length, 1);
    const id='00000000-0000-4000-8000-000000000001';
    await behaviorDs.query('INSERT INTO clinical.records(id) VALUES($1)', [id]);
    await behaviorDs.query('INSERT INTO clinical.access_log(record_id) VALUES($1)', [id]);
    await behaviorDs.query('INSERT INTO contact_requests(id) VALUES($1)', [id]);
    await behaviorDs.query('INSERT INTO contact_status_events(request_id) VALUES($1)', [id]);
    await behaviorDs.query('INSERT INTO cancellation_requests(quote_id) VALUES($1)', [id]);
    await behaviorDs.query('INSERT INTO cancellation_reviews(quote_id) VALUES($1)', [id]);
    await behaviorDs.query('INSERT INTO refund_receipts(quote_id) VALUES($1)', [id]);
    await behaviorDs.query('INSERT INTO refund_inquiries(quote_id) VALUES($1)', [id]);
    await behaviorDs.query('INSERT INTO inquiry_replies(quote_id) VALUES($1)', [id]);
    await behaviorDs.query('INSERT INTO client_accounts(id) VALUES($1)', [id]);
    await behaviorDs.query('INSERT INTO academy_enrolments(cohort,client_id) VALUES($1,$2)', [id,id]);
    await behaviorDs.query('INSERT INTO academy_results(cohort,client_id) VALUES($1,$2)', [id,id]);
    const blocked = async (sql, params=[]) => assert.rejects(behaviorDs.query(sql,params), /foreign key constraint/i);
    await blocked('DELETE FROM clinical.records WHERE id=$1',[id]);
    await blocked('DELETE FROM contact_requests WHERE id=$1',[id]);
    for (const table of ['cancellation_requests','cancellation_reviews','refund_receipts','refund_inquiries']) await blocked(`DELETE FROM ${table} WHERE quote_id=$1`,[id]);
    await blocked('DELETE FROM client_accounts WHERE id=$1',[id]);
    await blocked('DELETE FROM academy_enrolments WHERE cohort=$1',[id]);
    assert.equal((await behaviorDs.query('SELECT count(*)::int AS n FROM clinical.access_log'))[0].n,1);
    assert.equal((await behaviorDs.query('SELECT count(*)::int AS n FROM contact_status_events'))[0].n,1);
    assert.equal((await behaviorDs.query('SELECT count(*)::int AS n FROM refund_receipts'))[0].n,1);
    assert.equal((await behaviorDs.query('SELECT count(*)::int AS n FROM inquiry_replies'))[0].n,1);
    assert.equal((await behaviorDs.query('SELECT count(*)::int AS n FROM academy_results'))[0].n,1);
    await behaviorDs.query('DELETE FROM clinical.access_log'); await behaviorDs.query('DELETE FROM clinical.records WHERE id=$1',[id]);
    await behaviorDs.query('DELETE FROM contact_status_events'); await behaviorDs.query('DELETE FROM contact_requests WHERE id=$1',[id]);
    await behaviorDs.query('DELETE FROM inquiry_replies'); await behaviorDs.query('DELETE FROM refund_inquiries'); await behaviorDs.query('DELETE FROM refund_receipts'); await behaviorDs.query('DELETE FROM cancellation_reviews'); await behaviorDs.query('DELETE FROM cancellation_requests');
    await behaviorDs.query('DELETE FROM academy_results'); await behaviorDs.query('DELETE FROM academy_enrolments'); await behaviorDs.query('DELETE FROM client_accounts');
    await behaviorDs.query('INSERT INTO clinical.access_log(record_id) VALUES(NULL)');
    assert.equal((await behaviorDs.query('SELECT count(*)::int AS n FROM clinical.access_log WHERE record_id IS NULL'))[0].n,1,'nullable clinical reference remains allowed');
    results.push('native synthetic fixture: all eight RESTRICT edges block parent deletion and retain children; child-first delete succeeds; nullable clinical FK remains nullable');
  } finally { await behaviorDs.destroy(); }

  console.log(JSON.stringify({ engine:'PostgreSQL native', server:(await (async()=>{const c=await admin(fullDb);try{return (await c.query('SHOW server_version')).rows[0].server_version}finally{await c.end()}})()), runner:'TypeORM DataSource/Nest production startup plus MigrationExecutor', results, result:'PASS' }, null, 2));
} finally {
  await dropDb(fullDb); await dropDb(orphanDb); await dropDb(rollbackDb);
}
