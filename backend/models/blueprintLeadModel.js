/**
 * ============================================================
 *  Blueprint lead model — MySQL data access for the
 *  `blueprint_leads` table.
 *
 *  Used by POST /api/lead when leadSource === "blueprint_campaign".
 *  Every value goes through a PREPARED statement (`?` placeholders)
 *  — no SQL string concatenation anywhere.
 *
 *  Uses the SAME pooled MySQL connection as the contact API
 *  (config/mysql.js) — no second connection is created.
 * ============================================================
 */
 const mysql = require("../config/mysql");
 const { migrationFiles, readMigration, splitStatements } = require("../database/sql");

 const TABLE = "blueprint_leads";

 /**
  * Create the schema (database + blueprint_leads table) when missing.
  * Idempotent: runs the same SQL migration files used by `npm run migrate`,
  * so it is safe to call on every boot.
  */
 async function ensureSchema() {
   await mysql.ensureDatabase();

   const connection = await mysql.getConnection();
   try {
     for (const file of migrationFiles()) {
       for (const statement of splitStatements(readMigration(file))) {
         await connection.query(statement);
       }
     }
   } finally {
     connection.release();
   }
 }

 /* ---------------- writes ---------------- */

 /**
  * Insert ONE Blueprint lead. `createdAt` is filled in by MySQL.
  * Throws if the insert fails — the caller must treat the submission
  * as failed and NOT report success to the visitor.
  * @returns {Promise<{id: string}>} the database-generated id
  */
 async function insertBlueprintLead({ name, email, websiteUrl, phone, country, service }) {
   const sql = `INSERT INTO \`${TABLE}\`
       (\`name\`, \`email\`, \`websiteUrl\`, \`phone\`, \`country\`, \`service\`)
      VALUES (?, ?, ?, ?, ?, ?)`;

   const params = [name, email, websiteUrl || "", phone, country, service || ""];

   const [result] = await mysql.execute(sql, params);
   return { id: String(result.insertId) };
 }

 /* ---------------- reads (used by scripts / the future Admin Panel) ---------------- */

 async function findBlueprintLeadById(id) {
   const [rows] = await mysql.execute(
     `SELECT * FROM \`${TABLE}\` WHERE \`id\` = ? LIMIT 1`,
     [id]
   );
   return rows[0] || null;
 }

 /**
  * Find an existing Blueprint lead by email + phone (for duplicate handling
  * on retries / resubmissions). Returns the row or null.
  */
 async function findDuplicateBlueprintLead(email, phone) {
   if (!email && !phone) return null;
   const [rows] = await mysql.execute(
     `SELECT * FROM \`${TABLE}\`
      WHERE (\`email\` = ? OR ? IS NULL)
        AND (\`phone\` = ? OR ? IS NULL)
      LIMIT 1`,
     [email, email, phone, phone]
   );
   return rows[0] || null;
 }

 /**
  * Update an existing Blueprint lead row.
  */
 async function updateBlueprintLead(id, { name, email, websiteUrl, phone, country, service }) {
   const sql = `UPDATE \`${TABLE}\`
       SET \`name\` = ?, \`email\` = ?, \`websiteUrl\` = ?, \`phone\` = ?, \`country\` = ?, \`service\` = ?
      WHERE \`id\` = ?`;
   const params = [name, email, websiteUrl || "", phone, country, service || "", id];
   await mysql.execute(sql, params);
   return findBlueprintLeadById(id);
 }

 async function listBlueprintLeads(filters = {}) {
   const where = [];
   const params = [];

   if (filters.country) {
     where.push("`country` = ?");
     params.push(String(filters.country));
   }
   if (filters.email) {
     where.push("`email` LIKE ?");
     params.push(`%${String(filters.email).replace(/[%_]/g, "\\$&")}%`);
   }
   if (filters.q) {
     const term = `%${String(filters.q).replace(/[%_]/g, "\\$&")}%`;
     where.push("(`name` LIKE ? OR `email` LIKE ?)");
     params.push(term, term);
   }
   if (filters.from) {
     where.push("`createdAt` >= ?");
     params.push(filters.from);
   }
   if (filters.to) {
     where.push("`createdAt` <= ?");
     params.push(filters.to);
   }

   const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
   const limit = Math.min(Math.max(parseInt(filters.limit, 10) || 50, 1), 500);
   const offset = Math.max(parseInt(filters.offset, 10) || 0, 0);

   const sql = `SELECT * FROM \`${TABLE}\` ${clause}
                ORDER BY \`createdAt\` DESC, \`id\` DESC
                LIMIT ? OFFSET ?`;

   const [rows] = await mysql.execute(sql, [...params, limit, offset]);
   return rows;
 }

 async function countBlueprintLeads(filters = {}) {
   const where = [];
   const params = [];

   if (filters.country) {
     where.push("`country` = ?");
     params.push(String(filters.country));
   }
   if (filters.email) {
     where.push("`email` LIKE ?");
     params.push(`%${String(filters.email).replace(/[%_]/g, "\\$&")}%`);
   }
   if (filters.q) {
     const term = `%${String(filters.q).replace(/[%_]/g, "\\$&")}%`;
     where.push("(`name` LIKE ? OR `email` LIKE ?)");
     params.push(term, term);
   }

   const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
   const [rows] = await mysql.execute(
     `SELECT COUNT(*) AS total FROM \`${TABLE}\` ${clause}`,
     params
   );
   return Number(rows[0] ? rows[0].total : 0);
 }

 module.exports = {
   TABLE,
   ensureSchema,
   insertBlueprintLead,
   findBlueprintLeadById,
   findDuplicateBlueprintLead,
   updateBlueprintLead,
   listBlueprintLeads,
   countBlueprintLeads,
 };
