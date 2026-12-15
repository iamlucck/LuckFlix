"""One-time migration, all-or-nothing. Run with application stopped."""
import os, re, sqlite3, datetime, pathlib, urllib.parse, argparse
import psycopg
from psycopg import sql
ROOT=pathlib.Path(__file__).resolve().parents[1]
TABLES=['Title','Platform','WatchHistory','Rating','Season','Episode','EpisodeWatch','LuckFlixImportMemory']
DATES={'createdAt','updatedAt','watchedAt','airDate'}
BOOL={'favorite','active'}
def read_env():
    for line in (ROOT/'.env.postgres').read_text(encoding='utf-8-sig').splitlines():
        if line.startswith('DIRECT_URL='):
            u=urllib.parse.urlsplit(line.split('=',1)[1].strip().strip('"\''))
            q=[(k,v) for k,v in urllib.parse.parse_qsl(u.query) if k in ('sslmode','connect_timeout')]
            if not any(k=='sslmode' for k,v in q): q.append(('sslmode','require'))
            return urllib.parse.urlunsplit(u._replace(query=urllib.parse.urlencode(q)))
    raise ValueError('DIRECT_URL ausente')
def source(p):
    if not p.is_file(): raise FileNotFoundError(p)
    c=sqlite3.connect(p.resolve().as_uri()+'?mode=ro',uri=True); c.row_factory=sqlite3.Row
    if c.execute('PRAGMA integrity_check').fetchone()[0]!='ok': raise ValueError('SQLite invÃ¡lido')
    return c
def exists(c,t): return c.execute('SELECT 1 FROM sqlite_master WHERE type=\'table\' AND lower(name)=lower(?)',(t,)).fetchone() is not None
def convert(k,v):
    if v is None: return None
    if k in BOOL: return bool(v)
    if k in DATES:
        if isinstance(v,(int,float)): return datetime.datetime.fromtimestamp(v/1000,datetime.timezone.utc).replace(tzinfo=None)
        d=datetime.datetime.fromisoformat(v.replace('Z','+00:00')); return d.astimezone(datetime.timezone.utc).replace(tzinfo=None) if d.tzinfo else d
    return v
def run_ddl(cur,path):
    for statement in path.read_text().split(';'):
        if statement.strip(): cur.execute(statement)
def copy(cur,c,t,schema):
    if not exists(c,t):
        if t=='LuckFlixImportMemory': return
        raise ValueError('Tabela ausente: '+t)
    target=t.lower() if t=='LuckFlixImportMemory' else t
    rows=c.execute('SELECT * FROM "'+t+'"'); keys=[x[0] for x in rows.description]
    query=sql.SQL('INSERT INTO {}.{} ({}) VALUES ({})').format(sql.Identifier(schema),sql.Identifier(target),sql.SQL(',').join(map(sql.Identifier,keys)),sql.SQL(',').join(sql.Placeholder() for _ in keys))
    n=0
    while batch:=rows.fetchmany(500):
        cur.executemany(query,[tuple(convert(k,r[k]) for k in keys) for r in batch]); n+=len(batch)
    cur.execute(sql.SQL('SELECT count(*) FROM {}.{}').format(sql.Identifier(schema),sql.Identifier(target)))
    if cur.fetchone()[0]!=n: raise ValueError('Contagem divergente')
    if 'id' in keys:
        cur.execute(sql.SQL('SELECT setval(pg_get_serial_sequence(%s, %s), COALESCE(MAX(id),1), MAX(id) IS NOT NULL) FROM {}.{}').format(sql.Identifier(schema),sql.Identifier(target)),(schema+'."'+target+'"','id'))
    print(schema,t,n)
def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--apply',action='store_true'); args=ap.parse_args()
    with source(ROOT/'prisma/luckflix.db') as owner:
        accounts=list(owner.execute('SELECT id,username,password,role,active FROM LFAccount')) if exists(owner,'LFAccount') else []
        ids=[r['id'] for r in accounts if r['id']!='owner']
        if any(not re.fullmatch('[a-f0-9]{32}',i) for i in ids): raise ValueError('ID invÃ¡lido')
        if accounts and not any(r['id']=='owner' and r['role']=='admin' for r in accounts): raise ValueError('Administrador ausente')
        expected=set(ids); actual={p.stem for p in (ROOT/'prisma/accounts').glob('*.db')}
        if actual!=expected: raise ValueError('Arquivos de contas divergentes; revise antes de migrar')
        with psycopg.connect(host=urllib.parse.urlsplit(read_env()).hostname, port=urllib.parse.urlsplit(read_env()).port, user=urllib.parse.unquote(urllib.parse.urlsplit(read_env()).username or ""), password=urllib.parse.unquote(urllib.parse.urlsplit(read_env()).password or ""), dbname=urllib.parse.urlsplit(read_env()).path.lstrip("/"), sslmode="require", connect_timeout=15) as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT current_database(), to_regclass('public.lfaccount')")
                db,existing=cur.fetchone(); print('Banco:',db)
                if existing: raise ValueError('Destino jÃ¡ inicializado; nÃ£o sobrescrever')
                run_ddl(cur,ROOT/'prisma/cloud-auth.sql')
                for r in accounts: cur.execute('INSERT INTO public.lfaccount VALUES (%s,%s,%s,%s,%s)',tuple(r))
                for i in ['owner']+ids:
                    schema='lf_'+i
                    cur.execute(sql.SQL('CREATE SCHEMA {}').format(sql.Identifier(schema)))
                    cur.execute(sql.SQL('REVOKE ALL ON SCHEMA {} FROM PUBLIC,anon,authenticated').format(sql.Identifier(schema)))
                    cur.execute(sql.SQL('SET LOCAL search_path TO {}').format(sql.Identifier(schema)))
                    run_ddl(cur,ROOT/'prisma/cloud-account.sql')
                    c=owner if i=='owner' else source(ROOT/'prisma/accounts'/ (i+'.db'))
                    try:
                        for t in TABLES: copy(cur,c,t,schema)
                    finally:
                        if c is not owner: c.close()
                if not args.apply: conn.rollback(); print('SimulaÃ§Ã£o concluÃ­da: alteraÃ§Ãµes revertidas.')
                else: print('ValidaÃ§Ã£o concluÃ­da; gravando transaÃ§Ã£o.')
if __name__=='__main__':
    try: main()
    except Exception as e:
        print('Migracao interrompida:', type(e).__name__)
        tb = e.__traceback__
        while tb is not None:
            print('Linha do erro:', tb.tb_lineno)
            tb = tb.tb_next
        raise SystemExit(1) from None

