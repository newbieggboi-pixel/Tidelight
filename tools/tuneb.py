import re,sys
pk,sk=float(sys.argv[1]),float(sys.argv[2]); b=open('/home/claude/fish/game/data/bosses.js').read()
B=dict(pond=(1.75,7),reef=(4.1,7.6),sea=(6.5,8.4),ice=(10.2,9),deep=(16,9.6),trench=(29,10.4),xmas=(.74,7.6)); E=dict(a.split('=') for a in sys.argv[3:])
for z,(p,s) in B.items(): b=re.sub(r"(zone: '%s'.*?fight: F\()[\d.]+, [\d.]+"%z,lambda m:m[1]+f"{round(p*pk*float(E.get(z,1)),2)}, {round(s*sk,1)}",b)
open('/home/claude/fish/game/data/bosses.js','w').write(b)
