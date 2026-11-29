'use client';
import {useEffect,useState} from 'react';
import {supabase} from '../../lib/supabase';
export default function PrivateRng(){
 const [html,setHtml]=useState(''),[message,setMessage]=useState('Checking access…');
 useEffect(()=>{let active=true;let sequence=0;async function load(){const n=++sequence;setHtml('');const {data:{session}}=await supabase.auth.getSession();if(!active||n!==sequence)return;if(!session){setMessage('Private test. Sign in with the authorized account.');return;}try{const res=await fetch('/api/private-rng',{headers:{Authorization:`Bearer ${session.access_token}`},cache:'no-store'});if(!active||n!==sequence)return;if(!res.ok){setMessage(res.status===404?'Private test — access denied.':await res.text());return;}const data=await res.json();if(active&&n===sequence)setHtml(data.html);}catch{if(active)setMessage('Unable to load private test.');}}void load();const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'||event==='SIGNED_IN'||event==='USER_UPDATED')queueMicrotask(()=>{if(active)void load();});});return()=>{active=false;subscription.unsubscribe();};},[]);
 return html?<iframe title="ihPS private RNG" srcDoc={html} sandbox="allow-scripts allow-same-origin allow-downloads allow-modals" allow="autoplay" style={{width:'100%',height:'100dvh',border:0,display:'block'}}/>:<main style={{padding:40,color:'white'}}><h1>ihPS RNG</h1><p>{message}</p><a href="/">Return to ihPS</a> · <a href="/login">Sign in</a></main>;
}
