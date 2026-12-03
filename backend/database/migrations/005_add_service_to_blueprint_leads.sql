-- ============================================================
--  005 — add `service` column to blueprint_leads
--  Blueprint Campaign form now captures "Which service are you
--  looking for?" and stores it with the lead.
--  Idempotent: safe to run on every boot / deploy.
-- ============================================================

SET @col_exists = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'blueprint_leads'
    AND COLUMN_NAME = 'service'
);

SET @ddl = IF(@col_exists > 0,
  'SELECT 1 AS service_column_already_exists',
  'ALTER TABLE `blueprint_leads` ADD COLUMN `service` VARCHAR(120) NOT NULL DEFAULT \'\' AFTER `country`'
);

PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
