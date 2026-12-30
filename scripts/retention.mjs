import {pool} from "../lib/auth.mjs"
try{
  await pool.query("DELETE FROM requests WHERE expires_at<=now(); DELETE FROM limits WHERE until_at<=now()")
}finally{await pool.end()}
