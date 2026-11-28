import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

type Question = { question: string; options: string[]; answer: number; explanation: string };
type Paper = { title: string; questions: Question[]; secondsPerQuestion: number };

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [mode, setMode] = useState<'signup'|'login'>('signup');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [name, setName] = useState(''); const [message, setMessage] = useState('');
  const [grade, setGrade] = useState('Class 10'); const [board, setBoard] = useState('CBSE');
  const [exam, setExam] = useState('School'); const [subject, setSubject] = useState('Science');
  const [topic, setTopic] = useState(''); const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState('Medium'); const [seconds, setSeconds] = useState(60);
  const [paper, setPaper] = useState<Paper|null>(null); const [qIndex, setQIndex] = useState(0);
  const [remaining, setRemaining] = useState(60); const [choice, setChoice] = useState<number|null>(null);
  const [dark, setDark] = useState(true); const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState<string[]>([]);
  const api = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!paper) return;
    setRemaining(paper.secondsPerQuestion);
    const timer = window.setInterval(() => setRemaining(v => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [paper, qIndex]);

  async function auth(e: React.FormEvent) {
    e.preventDefault(); setMessage('');
    if (!supabase) { setMessage('Add Supabase URL and anon key in client environment variables.'); return; }
    const result = mode === 'signup'
      ? await supabase.auth.signUp({email,password,options:{data:{display_name:name || 'Student'}}})
      : await supabase.auth.signInWithPassword({email,password});
    setMessage(result.error?.message || (mode==='signup'?'Account created. Check your email if confirmation is enabled.':'Login successful.'));
  }
  async function generate() {
    if (!session) return;
    setLoading(true); setMessage('');
    try {
      const response = await fetch(`${api}/api/papers/generate`, {method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${session.access_token}`},body:JSON.stringify({grade,board,exam,subject,topic,count,difficulty,secondsPerQuestion:seconds})});
      const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Generation failed');
      setPaper(data.paper); setQIndex(0); setChoice(null);
    } catch (e:any) { setMessage(e.message); } finally { setLoading(false); }
  }
  async function savePaper() {
    if (!supabase || !session || !paper) return;
    const {error} = await supabase.from('saved_papers').insert({user_id:session.user.id,title:paper.title,config:{grade,board,exam,subject,topic,difficulty},questions:paper.questions});
    setMessage(error?.message || 'Paper saved in your profile.');
  }
  async function saveProfile() {
    if (!supabase || !session) return;
    const {error} = await supabase.from('profiles').upsert({id:session.user.id,display_name:name,grade,board,exam_target:exam,theme:dark?'dark':'light'});
    setMessage(error?.message || 'Profile saved.');
  }

  if (!session) return <main className={dark?'page dark':'page light'}><section className="auth card">
    <div className="logo">✦</div><p className="eyebrow">YOUR PERSONAL LEARNING SPACE</p><h1>AI STUDY HUB</h1><p className="muted">Learn smarter. Practice better. Grow every day.</p>
    <div className="switch"><button className={mode==='signup'?'selected':''} onClick={()=>setMode('signup')}>Register</button><button className={mode==='login'?'selected':''} onClick={()=>setMode('login')}>Login</button></div>
    <form onSubmit={auth}>{mode==='signup'&&<label>Student name<input value={name} onChange={e=>setName(e.target.value)} required placeholder="Your name"/></label>}<label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="student@example.com"/></label><label>Password<input type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required placeholder="At least 8 characters"/></label><button className="primary">{mode==='signup'?'Create free account':'Login securely'}</button></form>
    {message&&<p className="notice">{message}</p>}<small>Your profile and saved papers are private to your account. Never share your password.</small>
  </section></main>;

  const question = paper?.questions[qIndex];
  return <main className={dark?'page dark':'page light'}><header className="header"><div><p className="eyebrow">STUDENT WORKSPACE</p><h2>AI STUDY HUB</h2></div><div className="actions"><button onClick={()=>setDark(!dark)}>{dark?'Light':'Dark'} mode</button><button onClick={()=>supabase?.auth.signOut()}>Logout</button></div></header>
  <section className="welcome"><p className="eyebrow">WELCOME BACK</p><h1>Build your learning streak.</h1><p className="muted">Practice across school subjects and competitive exams.</p></section>
  <section className="card"><h2>AI Question Paper Maker</h2><div className="formgrid">
    <label>Class / level<select value={grade} onChange={e=>setGrade(e.target.value)}>{['Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10','Class 11','Class 12','Undergraduate','Advanced'].map(x=><option>{x}</option>)}</select></label>
    <label>Board<select value={board} onChange={e=>setBoard(e.target.value)}>{['CBSE','ICSE','RBSE','Maharashtra State Board','Other'].map(x=><option>{x}</option>)}</select></label>
    <label>Exam target<select value={exam} onChange={e=>setExam(e.target.value)}>{['School','CET','NEET','JEE Main','JEE Advanced','CUET','Olympiad','NDA','Other'].map(x=><option>{x}</option>)}</select></label>
    <label>Subject<input value={subject} onChange={e=>setSubject(e.target.value)}/></label>
    <label>Topic<input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="e.g. Electricity or Algebra"/></label>
    <label>Questions<select value={count} onChange={e=>setCount(Number(e.target.value))}>{[5,10,15,20,30,50].map(x=><option value={x}>{x}</option>)}</select></label>
    <label>Difficulty<select value={difficulty} onChange={e=>setDifficulty(e.target.value)}>{['Easy','Medium','Hard','Mixed'].map(x=><option>{x}</option>)}</select></label>
    <label>Seconds per question<select value={seconds} onChange={e=>setSeconds(Number(e.target.value))}>{[15,30,45,60,90,120,180].map(x=><option value={x}>{x}s</option>)}</select></label>
  </div><button className="primary" disabled={loading} onClick={generate}>{loading?'Generating…':'Generate AI paper'}</button>
  {message&&<p className="notice">{message}</p>}
  {paper&&question&&<div className="quiz"><div className="row"><b>Question {qIndex+1} / {paper.questions.length}</b><b>⏱ {remaining}s</b></div><h3>{question.question}</h3>{question.options.map((option,i)=><button className={choice===i?'option chosen':'option'} onClick={()=>setChoice(i)}>{String.fromCharCode(65+i)}. {option}</button>)}<button className="primary" onClick={()=>{if(qIndex<paper.questions.length-1){setQIndex(qIndex+1);setChoice(null)}else{setPaper(null);setMessage('Quiz finished. Save your paper to keep it in your account.')}}}>{qIndex===paper.questions.length-1?'Finish':'Next question'}</button><button className="link" onClick={savePaper}>Save paper to profile</button></div>}
  </section>
  <section className="card"><h2>Daily study tasks</h2>{['Revise one topic from today','Complete a 10-question practice set','Review yesterday’s mistakes'].map(task=><label className="task"><input type="checkbox" checked={tasks.includes(task)} onChange={e=>setTasks(e.target.checked?[...tasks,task]:tasks.filter(t=>t!==task))}/>{task}</label>)}</section>
  <section className="card"><h2>Student profile</h2><div className="formgrid"><label>Display name<input value={name} onChange={e=>setName(e.target.value)}/></label><label>Email<input value={session.user.email||''} disabled/></label></div><button className="primary" onClick={saveProfile}>Save profile</button></section>
  <footer>AI STUDY HUB · Private student workspace</footer></main>;
}
