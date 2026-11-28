import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

const app = express();
app.use(helmet());
app.use(cors({origin:process.env.CLIENT_ORIGIN || 'http://localhost:5173'}));
app.use(express.json({limit:'100kb'}));
const admin = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY) : null;

async function requireStudent(req:any,res:any,next:any) {
  const token = req.header('authorization')?.replace(/^Bearer\\s+/i,'');
  if (!token || !admin) return res.status(401).json({error:'Please sign in first.'});
  const {data,error} = await admin.auth.getUser(token);
  if (error || !data.user) return res.status(401).json({error:'Session invalid. Please sign in again.'});
  req.student = data.user; next();
}
app.get('/api/health',(_req,res)=>res.json({ok:true,service:'AI STUDY HUB API'}));
const schema = z.object({
  grade:z.string().min(1).max(40), board:z.string().min(1).max(60),
  exam:z.string().min(1).max(60), subject:z.string().min(1).max(80),
  topic:z.string().max(160).default(''), count:z.number().int().min(5).max(50),
  difficulty:z.enum(['Easy','Medium','Hard','Mixed']),
  secondsPerQuestion:z.number().int().min(15).max(300)
});
app.post('/api/papers/generate',requireStudent,async(req,res)=>{
  const parsed=schema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'Please check your paper settings.'});
  if(!process.env.AI_API_KEY)return res.status(503).json({error:'AI generation is not configured on the server yet.'});
  const c=parsed.data;
  const prompt=`Create an age-appropriate educational practice quiz for ${c.grade}, ${c.board}, exam focus ${c.exam}, subject ${c.subject}, topic ${c.topic||'a suitable core topic'}, difficulty ${c.difficulty}. Generate exactly ${c.count} original multiple-choice questions. Return ONLY JSON: {"title":"...","questions":[{"question":"...","options":["A","B","C","D"],"answer":0,"explanation":"brief explanation"}]}. answer is zero-based. Ensure one unambiguous correct answer per question.`;
  try{
    const response=await fetch(process.env.AI_API_URL||'https://api.openai.com/v1/chat/completions',{
      method:'POST',headers:{Authorization:`Bearer ${process.env.AI_API_KEY}`,'Content-Type':'application/json'},
      body:JSON.stringify({model:process.env.AI_MODEL||'gpt-4o-mini',temperature:0.5,response_format:{type:'json_object'},messages:[{role:'system',content:'Create accurate, age-appropriate educational questions. Output valid JSON only.'},{role:'user',content:prompt}]})
    });
    if(!response.ok)throw new Error('AI provider error');
    const payload:any=await response.json();const generated=JSON.parse(payload.choices?.[0]?.message?.content||'{}');
    if(!Array.isArray(generated.questions)||generated.questions.length!==c.count)throw new Error('Invalid question count');
    const questions=generated.questions.map((q:any)=>({question:String(q.question||''),options:Array.isArray(q.options)?q.options.slice(0,4).map(String):[],answer:Number(q.answer),explanation:String(q.explanation||'')}));
    if(questions.some((q:any)=>!q.question||q.options.length!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3))throw new Error('Invalid question format');
    res.json({paper:{title:String(generated.title||c.subject+' practice paper'),questions,secondsPerQuestion:c.secondsPerQuestion}});
  }catch(err){console.error(err);res.status(502).json({error:'Could not generate a reliable paper. Please try again.'});}
});
const port=Number(process.env.PORT||4000);
app.listen(port,()=>console.log('AI STUDY HUB API listening on '+port));
