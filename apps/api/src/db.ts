import {Pool, PoolClient, QueryResultRow} from 'pg';
import {randomUUID} from 'crypto';
import fs from 'fs';
import path from 'path';
import {config} from './config';
export const pool = new Pool({connectionString:config.databaseUrl, max:8, connectionTimeoutMillis:7000, idleTimeoutMillis:30000});
pool.on('error', e=>console.error('PostgreSQL pool error:',e.message));
export function uid(){return randomUUID();}
export async function query<T extends QueryResultRow=any>(sql:string, values:any[]=[]){return pool.query<T>(sql,values);}
export async function transaction<T>(work:(client:PoolClient)=>Promise<T>):Promise<T>{const c=await pool.connect();try{await c.query('BEGIN');const result=await work(c);await c.query('COMMIT');return result;}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}
export async function initDb(){
 const file=path.resolve(__dirname,'../src/schema.sql');
 const sql=fs.readFileSync(file,'utf8');
 await pool.query(sql);
}
export async function addAudit(orgId:string,actorId:string|null,kind:string,detail:Record<string,unknown>={},requestId:string|null=null, client?:PoolClient){
 const execute=client||pool;
 await execute.query('INSERT INTO audit_events(id,organization_id,request_id,actor_id,kind,detail) VALUES($1,$2,$3,$4,$5,$6)',[uid(),orgId,requestId,actorId,kind,JSON.stringify(detail)]);
}
