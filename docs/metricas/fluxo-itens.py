# Tempos por etapa e eficiência de fluxo de PRs mesclados (docs/fluxo-de-valor.md).
# Só lê, pelo gh autenticado. Uso: python docs/metricas/fluxo-itens.py 59 58 57 56
# Processamento [estimativa]: os commits do PR são agrupados em sessões (intervalo de até 3 h
# entre commits) e cada sessão conta do primeiro ao último commit, com no mínimo 30 min
# (sessão de um commit só). Horas corridas.
import json,subprocess,datetime as dt,sys
R="Pedrooarj/projeto-nativas"
def gh(*a): return json.loads(subprocess.check_output(["gh",*a],text=True,encoding="utf-8"))
def t(s): return dt.datetime.fromisoformat(s.replace("Z","+00:00"))
def h(x): return round(x.total_seconds()/3600,1)
for n in sys.argv[1:]:
    p=gh("pr","view",n,"-R",R,"--json","createdAt,mergedAt,author,closingIssuesReferences,commits,reviews,title")
    iss=p["closingIssuesReferences"]
    ic=None
    if iss:
        i=gh("issue","view",str(iss[0]["number"]),"-R",R,"--json","createdAt,number"); ic=t(i["createdAt"]); inum=i["number"]
    cs=sorted(t(c["committedDate"]) for c in p["commits"])
    # sessões: commits a menos de 3 h um do outro formam uma sessão; cada sessão conta no mínimo 30 min
    sess=[];cur=[cs[0],cs[0]]
    for c in cs[1:]:
        if c-cur[1]<=dt.timedelta(hours=3): cur[1]=c
        else: sess.append(cur);cur=[c,c]
    sess.append(cur)
    proc=sum((max(b-a,dt.timedelta(minutes=30)) for a,b in sess),dt.timedelta())
    revs=sorted(t(r["submittedAt"]) for r in p["reviews"] if r["author"]["login"] not in("copilot-pull-request-reviewer",) and r["author"]["login"]!=p["author"]["login"])
    pc=t(p["createdAt"]); m=t(p["mergedAt"]); fr=revs[0] if revs else None
    start=ic or cs[0]
    lead=m-start
    print(f"PR #{n} | {p['author']['login']} | issue #{inum if ic else '-'} criada {ic.date() if ic else '-'} | 1º commit {cs[0]:%Y-%m-%d %H:%M} | PR {pc:%Y-%m-%d %H:%M} | 1ª revisão {fr:%Y-%m-%d %H:%M} | merge {m:%Y-%m-%d %H:%M}")
    print(f"   espera issue->commit {h(cs[0]-start)} h | commit->PR {h(pc-cs[0])} h | fila {h(fr-pc)} h | revisão->merge {h(m-fr)} h | lead {h(lead)} h | sessões {len(sess)} processamento~ {h(proc)} h | eficiência {round(100*proc/lead,1)}%")
    print(f"   lead desde 1º commit {h(m-cs[0])} h | eficiência desde 1º commit {round(100*proc/(m-cs[0]),1)}%")
