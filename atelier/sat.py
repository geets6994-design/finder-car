import sys
from pysat.solvers import Cadical153
# protocole: une requête par ligne: nvars|clause;clause...|assumptions
for line in sys.stdin:
    n,cl,_=line.rstrip('\n').split('|')
    s=Cadical153()
    for c in cl.split(';'):
        if c: s.add_clause([int(x) for x in c.split()])
    r=s.solve(); print(' '.join(map(str,s.get_model())) if r else 'UNSAT',flush=True)
