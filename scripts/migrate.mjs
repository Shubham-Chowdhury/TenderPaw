import {readFile} from "node:fs/promises"
import {getMigrations} from "better-auth/db/migration"
import {pool,settings} from "../lib/auth.mjs"

try {
  const migrations = await getMigrations(settings)
  await migrations.runMigrations()
  const sql=await readFile(new URL("../db/001.sql",import.meta.url),"utf8")
  await pool.query(sql)
  await pool.query(await readFile(new URL("../db/002.sql",import.meta.url),"utf8"))
  console.log("Database ready")
} finally {
  await pool.end()
}
