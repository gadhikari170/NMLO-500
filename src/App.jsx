
import React, { useEffect, useMemo, useState } from 'react'

function sample(arr, n) {
  const copy = [...arr]
  const out = []
  const take = Math.min(n, copy.length)
  for (let i=0;i<take;i++) {
    const idx = Math.floor(Math.random()*copy.length)
    out.push(copy.splice(idx,1)[0])
  }
  return out
}

export default function App(){
  const [all, setAll] = useState([])
  const [count, setCount] = useState(50) // default session size; you can set to 300
  const [seed, setSeed] = useState(Date.now())

  useEffect(()=>{
    (async () => {
      const res = await fetch('/data/questions.json')
      const data = await res.json()
      setAll(data)
    })()
  }, [])

  const questions = useMemo(()=> sample(all, count), [all, count, seed])

  const [i, setI] = useState(0)
  const [sel, setSel] = useState(null)
  const [locked, setLocked] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [missed, setMissed] = useState([])

  useEffect(()=>{ setI(0); setSel(null); setLocked(false); setCorrect(0); setMissed([]) }, [questions])

  const finished = i >= questions.length
  const q = questions[i]
  const progress = finished ? 100 : Math.round((i / questions.length) * 100)

  function submit() {
    if (sel===null || locked) return
    const ok = sel === q.answerIndex
    setLocked(true)
    if (ok) setCorrect(c=>c+1); else setMissed(m=>[...m, q.id])
  }

  function next() { if (!locked) return; setI(x=>x+1); setSel(null); setLocked(false) }
  function newSet() { setSeed(Date.now()) }

  return (
    <div className="container">
      <div className="card p">
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, flexWrap:'wrap'}}>
          <div>
            <div className="title">NMLS Federal Law Quiz (Multiple Choice)</div>
            <p className="muted">Randomized set • Explanations after submit • Score and review</p>
          </div>
          <button className="btn ghost" onClick={newSet}>New Random Set</button>
        </div>

        <div className="grid" style={{marginTop:8}}>
          <div>
            <label className="muted"># of Questions (max: 300+ in bank)</label><br/>
            <input type="number" min="5" max={all.length} value={count} onChange={e=>setCount(Math.max(5, Math.min(all.length, Number(e.target.value)||5)))} style={{padding:'10px', borderRadius:'10px', border:'1px solid #e2e8f0', width:'140px'}}/>
            <div className="muted" style={{marginTop:6}}>Bank size: {all.length}</div>
          </div>
          <div>
            <div className="muted">Score</div>
            <div style={{fontWeight:800, fontSize:20}}>{correct} / {questions.length}</div>
          </div>
        </div>

        {all.length === 0 ? <p className="muted" style={{marginTop:12}}>Loading questions…</p> : (
        <>
          <div style={{marginTop:14}}>
            <div className="progress"><div className="bar" style={{width: progress + '%'}}></div></div>
            <div className="muted" style={{marginTop:6}}>{finished ? 'Complete' : `Question ${i+1} of ${questions.length}`}</div>
          </div>

          {!finished ? (
            <div style={{marginTop:16}}>
              <div className="badge">{q.law}</div> <span className="muted">ID: {q.id}</span>
              <h2 style={{margin:'10px 0 8px', fontSize:20}}>{q.stem}</h2>

              {q.choices.map((c, idx) => (
                <button key={idx}
                  className={['choice', locked && idx===q.answerIndex ? 'correct': '', locked && sel===idx && sel!==q.answerIndex ? 'wrong':''].join(' ')}
                  disabled={locked} onClick={()=>setSel(idx)}>
                  {c}
                </button>
              ))}

              {locked && (
                <div className="list" style={{marginTop:12}}>
                  <strong>{sel===q.answerIndex ? 'Correct!' : 'Explanation'}</strong>
                  <div style={{color:'#334155', marginTop:6}}>{q.explanation}</div>
                </div>
              )}

              <div className="row" style={{marginTop:12}}>
                <button className="btn" disabled={sel===null || locked} onClick={submit}>Submit</button>
                <button className="btn ghost" disabled={!locked} onClick={next}>Next</button>
              </div>
            </div>
          ) : (
            <div style={{marginTop:16}}>
              <h2 style={{marginTop:0}}>Session Complete</h2>
              <p className="muted">Score {correct} / {questions.length} ({Math.round((correct/questions.length)*100)}%)</p>
              <button className="btn" onClick={newSet}>New Random Set</button>

              <h3 style={{marginTop:16}}>Review Missed</h3>
              {missed.length === 0 ? <p className="muted">Nice! You didn’t miss any.</p> : (
                <div className="list">
                  {questions.filter(x=>missed.includes(x.id)).map(mq => (
                    <div key={mq.id} style={{marginBottom:12}}>
                      <div className="badge">{mq.law}</div> <span className="muted">ID: {mq.id}</span>
                      <div style={{fontWeight:600, marginTop:6}}>{mq.stem}</div>
                      <div>Answer: <strong>{mq.choices[mq.answerIndex]}</strong></div>
                      <div className="muted" style={{marginTop:4}}>{mq.explanation}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
        )}
      </div>
    </div>
  )
}
