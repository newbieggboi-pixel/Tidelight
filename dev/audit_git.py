"""Offline pre-push scan of reachable Git objects. Never print matched text."""
import collections, re, subprocess, sys
def git(*args):
    return subprocess.check_output(['git',*args])
rules={
    'private key': rb'-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----',
    'secret provider token': rb'(?:sb_secret_|github_pat_|gh[pousr]_|rnd_|sk-(?:proj-)?|AIza|AKIA|ASIA|xox[baprs]-)[A-Za-z0-9_-]{16,}',
    'bearer JWT': rb'eyJ[\w-]{12,}\.eyJ[\w-]{12,}\.[\w-]{15,}',
    'bot token': rb'\b[0-9]{7,13}:[A-Za-z0-9_-]{30,}\b',
    'DB password': rb'(?i)postgres(?:ql)?://[^@/\s]+:[^@/\s]+@',
    'literal secret': rb'''(?i)\b(?:TELEGRAM_BOT_TOKEN|ADMIN_CHAT_ID|SUPABASE_SERVICE_ROLE_KEY|client_secret|api_?key|admin_?pass(?:word)?|bot_?token|secret_?key|pp_id|pp_name)\b["']?[ \t]*[:=][ \t]*["']?(?!sb_publishable_)[\w+./=-]{9,}''',
    'recovery code': rb'\bTIDE-?(?!X)(?:[A-Z0-9]{5}-?){4}\b',
    'player export': rb'(?im)^(?:COPY (?:game\.)?(?:players|creds|tokens|slips|orders) .*FROM stdin|(?:player_id|user_id),[^\r\n]*(?:coins|save|ruby|email))',
    'email address': rb'(?i)\b[a-z0-9._+%-]+@[a-z0-9.-]+\.[a-z]{2,}\b',
}
patterns={k:re.compile(v) for k,v in rules.items()}
badfile=re.compile(r'(?i)(?:^|/)(?:\.env(?!\.example$).*|(?:credentials|service.account|players|customers|secrets?|orders|slips?|backup)\.(?:json|csv|tsv|txt)|.*\.(?:log|dump|bak|sqlite3?|db|pem|p12|key|har|tar|zip))$')
objs=git('rev-list','--objects','HEAD').splitlines()
counts=collections.Counter()
issues=0
with subprocess.Popen(['git','cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE) as proc:
    for line in objs:
        oid,_,path=line.partition(b' ')
        proc.stdin.write(oid+b'\n');proc.stdin.flush()
        _,kind,size=proc.stdout.readline().split()
        raw=proc.stdout.read(int(size));assert proc.stdout.read(1)==b'\n'
        if kind not in (b'blob',b'commit'):continue
        counts[kind]+=1
        filename=path.decode(errors='replace') or 'commit message'
        if badfile.search(filename):
            print('REVIEW',filename,'file type');issues+=1
        if kind==b'commit':raw=raw.partition(b'\n\n')[2]
        for label,pattern in patterns.items():
            for match in pattern.finditer(raw):
                if label=='email address' and kind==b'commit' and raw[:match.start()].split(b'\n')[-1].lower().startswith(b'co-authored-by:'):
                    continue
                if label=='literal secret' and match[0].split(b':')[-1].strip() in (b'CLOUD.key',b'E.SUPABASE_KEY'):
                    continue
                print('REVIEW',filename,raw.count(b'\n',0,match.start())+1,label)
                issues+=1
    proc.stdin.close()
assert proc.returncode==0
print('Checked',counts[b'commit'],'commits and',counts[b'blob'],'file versions. Review flags:',issues)
sys.exit(bool(issues))
