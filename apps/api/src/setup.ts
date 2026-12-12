import {initDb,pool} from './db';
(async()=>{try{await initDb();console.log('PostgreSQL tables and indexes are ready.');}catch(e){console.error(e);process.exitCode=1;}finally{await pool.end();}})();
