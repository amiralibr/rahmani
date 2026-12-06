import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Replaces destructive parent-delete cascades on retained history with explicit
 * NO ACTION constraints. Forward-only by design: down() refuses to reinstate
 * the data-destructive cascade behavior.
 */
export class HistoryProtection1795046400035 implements MigrationInterface {
  async up(q: QueryRunner) {
    // Validate all rows before changing any constraint. Nullable references are
    // deliberately excluded from orphan checks; this migration does not rewrite data.
    const orphanChecks: Array<[string, string]> = [
      ['clinical.access_log.record_id', 'SELECT count(*)::int AS n FROM clinical.access_log c LEFT JOIN clinical.records p ON p.id=c.record_id WHERE c.record_id IS NOT NULL AND p.id IS NULL'],
      ['contact_status_events.request_id', 'SELECT count(*)::int AS n FROM contact_status_events c LEFT JOIN contact_requests p ON p.id=c.request_id WHERE p.id IS NULL'],
      ['cancellation_reviews.quote_id', 'SELECT count(*)::int AS n FROM cancellation_reviews c LEFT JOIN cancellation_requests p USING (quote_id) WHERE p.quote_id IS NULL'],
      ['refund_receipts.quote_id', 'SELECT count(*)::int AS n FROM refund_receipts c LEFT JOIN cancellation_reviews p USING (quote_id) WHERE p.quote_id IS NULL'],
      ['refund_inquiries.quote_id', 'SELECT count(*)::int AS n FROM refund_inquiries c LEFT JOIN refund_receipts p USING (quote_id) WHERE p.quote_id IS NULL'],
      ['inquiry_replies.quote_id', 'SELECT count(*)::int AS n FROM inquiry_replies c LEFT JOIN refund_inquiries p USING (quote_id) WHERE p.quote_id IS NULL'],
      ['academy_enrolments.client_id', 'SELECT count(*)::int AS n FROM academy_enrolments c LEFT JOIN client_accounts p ON p.id=c.client_id WHERE c.client_id IS NOT NULL AND p.id IS NULL'],
      ['academy_results.(cohort,client_id)', 'SELECT count(*)::int AS n FROM academy_results c LEFT JOIN academy_enrolments p USING (cohort, client_id) WHERE p.cohort IS NULL'],
    ];
    for (const [relationship, sql] of orphanChecks) {
      const rows = await q.query(sql);
      if (Number(rows[0]?.n) !== 0) throw new Error(`Cannot protect ${relationship}: orphan rows exist; no constraint was changed.`);
    }

    // Names below are PostgreSQL's generated names in the original migrations.
    // New names are stable and intentionally explicit.
    await q.query('ALTER TABLE clinical.access_log DROP CONSTRAINT access_log_record_id_fkey');
    await q.query('ALTER TABLE clinical.access_log ADD CONSTRAINT clinical_access_log_record_id_history_fk FOREIGN KEY (record_id) REFERENCES clinical.records(id) ON DELETE RESTRICT');

    await q.query('ALTER TABLE contact_status_events DROP CONSTRAINT contact_status_events_request_id_fkey');
    await q.query('ALTER TABLE contact_status_events ADD CONSTRAINT contact_status_events_request_history_fk FOREIGN KEY (request_id) REFERENCES contact_requests(id) ON DELETE RESTRICT');

    await q.query('ALTER TABLE cancellation_reviews DROP CONSTRAINT cancellation_reviews_quote_id_fkey');
    await q.query('ALTER TABLE cancellation_reviews ADD CONSTRAINT cancellation_reviews_cancellation_history_fk FOREIGN KEY (quote_id) REFERENCES cancellation_requests(quote_id) ON DELETE RESTRICT');
    await q.query('ALTER TABLE refund_receipts DROP CONSTRAINT refund_receipts_quote_id_fkey');
    await q.query('ALTER TABLE refund_receipts ADD CONSTRAINT refund_receipts_review_history_fk FOREIGN KEY (quote_id) REFERENCES cancellation_reviews(quote_id) ON DELETE RESTRICT');
    await q.query('ALTER TABLE refund_inquiries DROP CONSTRAINT refund_inquiries_quote_id_fkey');
    await q.query('ALTER TABLE refund_inquiries ADD CONSTRAINT refund_inquiries_receipt_history_fk FOREIGN KEY (quote_id) REFERENCES refund_receipts(quote_id) ON DELETE RESTRICT');
    await q.query('ALTER TABLE inquiry_replies DROP CONSTRAINT inquiry_replies_quote_id_fkey');
    await q.query('ALTER TABLE inquiry_replies ADD CONSTRAINT inquiry_replies_inquiry_history_fk FOREIGN KEY (quote_id) REFERENCES refund_inquiries(quote_id) ON DELETE RESTRICT');

    await q.query('ALTER TABLE academy_enrolments DROP CONSTRAINT academy_enrolments_client_id_fkey');
    await q.query('ALTER TABLE academy_enrolments ADD CONSTRAINT academy_enrolments_client_history_fk FOREIGN KEY (client_id) REFERENCES client_accounts(id) ON DELETE RESTRICT');
    await q.query('ALTER TABLE academy_results DROP CONSTRAINT academy_results_cohort_client_id_fkey');
    await q.query('ALTER TABLE academy_results ADD CONSTRAINT academy_results_enrolment_history_fk FOREIGN KEY (cohort, client_id) REFERENCES academy_enrolments(cohort, client_id) ON DELETE RESTRICT');
  }

  async down(_q: QueryRunner): Promise<never> {
    throw new Error('HistoryProtection1795046400035 is forward-only; reverting would restore destructive ON DELETE CASCADE behavior.');
  }
}
