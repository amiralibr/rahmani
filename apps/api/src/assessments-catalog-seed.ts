import { MigrationInterface, QueryRunner } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { ASSESSMENT_CATALOG } from './assessments-catalog-data';

export class AssessmentCatalogSeed1795046400050 implements MigrationInterface {
  async up(q: QueryRunner) {
    for (const item of ASSESSMENT_CATALOG) {
      await q.query(
        `INSERT INTO psych_tests(
          id, slug, title_fa, title_en, description_fa, description_en,
          version_label, instructions_fa, instructions_en,
          is_paid, price_irr, status, schema_json
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,false,0,'published',$10::jsonb)
        ON CONFLICT (slug) DO NOTHING`,
        [
          randomUUID(),
          item.slug,
          item.title_fa,
          item.title_en,
          item.description_fa,
          item.description_en,
          '1.0',
          item.instructions_fa || '',
          item.instructions_en || '',
          JSON.stringify(item.schema_json),
        ]
      );
    }
  }
  async down(q: QueryRunner) {
    for (const item of ASSESSMENT_CATALOG) {
      await q.query(`DELETE FROM psych_tests WHERE slug = $1`, [item.slug]);
    }
  }
}

export class BootstrapIconsCleanup1795046400053 implements MigrationInterface {
  async up(q: QueryRunner) {
    for (const item of ASSESSMENT_CATALOG) {
      await q.query(
        `UPDATE psych_tests SET schema_json = $2::jsonb, updated_at = now() WHERE slug = $1`,
        [item.slug, JSON.stringify(item.schema_json)]
      );
    }
      await q.query(`UPDATE psych_tests SET schema_json = jsonb_set(schema_json, \'{icon}\', \'"bi-clipboard2-heart"\'::jsonb, true), updated_at = now() WHERE slug = \'child-emotional-behavioral-assessment\'`);
  }
  async down() {}
}
