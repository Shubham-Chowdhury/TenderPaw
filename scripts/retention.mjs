import {pool} from "../lib/auth.mjs"
import {pruneExpired} from "../lib/retention.mjs"
try{
  await pruneExpired()
}finally{await pool.end()}
