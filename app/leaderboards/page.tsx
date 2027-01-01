"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Player = {
  user_id: string; username: string; display_name: string | null;
  country_code: string | null; region: string | null; avatar_url: string | null;
  created_at: string; demon_points: number | string; challenge_points: number | string;
  overall_points: number | string; demon_records: number; challenge_records: number;
};
type Board = "overall" | "demon" | "challenge";
const PAGE_SIZE = 25;
const boards: { id: Board; title: string; description: string }[] = [
  { id: "overall", title: "OVERALL", description: "Demon + Challenge points" },
  { id: "demon", title: "DEMON LIST", description: "Only Demon List records" },
  { id: "challenge", title: "CHALLENGE LIST", description: "Only Challenge List records" },
];
function flag(code: string | null) {
  if (!code || !/^[A-Z]{2}$/.test(code)) return "🌐";
  return String.fromCodePoint(...Array.from(code, c => 127397 + c.charCodeAt(0)));
}
function safeAvatar(url: string | null) {
  if (!url) return null;
  try { return new URL(url).protocol === "https:" ? url : null; } catch { return null; }
}
function points(value: number | string) { return Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

export default function LeaderboardsPage() {
  const [board, setBoard] = useState<Board>("overall");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [players, setPlayers] = useState<Player[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const column = `${board}_points` as const;
  const [leaders,setLeaders]=useState<Player[]>([]);
  const [myRank,setMyRank]=useState<number|null>(null);
  const [myScore,setMyScore]=useState<Player|null>(null);
  const [rankMap,setRankMap]=useState<Record<string,number>>({});
  const activeBoard = useMemo(() => boards.find(b => b.id === board)!, [board]);

  useEffect(() => {
    let alive = true;
    void supabase.auth.getUser().then(({ data }) => { if (alive) setUserId(data.user?.id ?? null); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (alive) setUserId(session?.user.id ?? null);
    });
    return () => { alive = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      setLoading(true); setError("");
      let query = supabase.from("player_leaderboard_points")
        .select("user_id,username,display_name,country_code,region,avatar_url,created_at,demon_points,challenge_points,overall_points,demon_records,challenge_records", { count: "exact" });
      const term = search.trim().replace(/[%,()]/g, "");
      if (term) query = query.or(`username.ilike.%${term}%,display_name.ilike.%${term}%`);
      const result = await query.order(column, { ascending: false })
        .order("username", { ascending: true })
        .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
      if (!alive) return;
      if (result.error) { setError(result.error.message); setPlayers([]); setCount(0); }
      else { setPlayers((result.data ?? []) as Player[]); setCount(result.count ?? 0); }
      setLoading(false);
    }, search ? 250 : 0);
    return () => { alive = false; clearTimeout(timer); };
  }, [board, search, page, column]);

  useEffect(()=>{let active=true;setLeaders([]);setMyRank(null);setMyScore(null);void(async()=>{
    const top=await supabase.from("player_leaderboard_points").select("*").gt(column,0).order(column,{ascending:false}).order("username",{ascending:true}).limit(3);
    if(active&&!top.error)setLeaders((top.data??[]) as Player[]);
    if(!userId)return;
    const mine=await supabase.from("player_leaderboard_points").select("*").eq("user_id",userId).maybeSingle();
    if(!active||mine.error||!mine.data)return;const p=mine.data as Player;setMyScore(p);
    const [higher,tied]=await Promise.all([supabase.from("player_leaderboard_points").select("user_id",{count:"exact",head:true}).gt(column,p[column]),supabase.from("player_leaderboard_points").select("user_id",{count:"exact",head:true}).eq(column,p[column]).lt("username",p.username)]);
    if(active&&!higher.error&&!tied.error)setMyRank(1+(higher.count??0)+(tied.count??0));
  })();return()=>{active=false};},[column,userId]);
  useEffect(()=>{let active=true;setRankMap({});if(!search.trim())return;void Promise.all(players.map(async p=>{const [a,b]=await Promise.all([supabase.from("player_leaderboard_points").select("user_id",{count:"exact",head:true}).gt(column,p[column]),supabase.from("player_leaderboard_points").select("user_id",{count:"exact",head:true}).eq(column,p[column]).lt("username",p.username)]);return [p.user_id,a.error||b.error?0:1+(a.count??0)+(b.count??0)] as const;})).then(rows=>{if(active)setRankMap(Object.fromEntries(rows));});return()=>{active=false};},[players,column,search]);
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  return (
    <main className="min-h-screen bg-[#101014] px-3 py-4 text-white sm:px-6 sm:py-7">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <Link href="/" className="text-3xl font-black text-ihps-500">ihPS</Link>
          <nav className="flex flex-wrap gap-1.5 text-xs font-extrabold sm:gap-2 sm:text-sm">
            <Link href="/" className="rounded-lg bg-[#29292f] px-4 py-2 hover:bg-[#38383f]">VIEW LISTS</Link>
            <Link href="/leaderboards" className="rounded-lg bg-ihps-500 px-4 py-2">LEADERBOARDS</Link>
            <Link href="/profile" className="rounded-lg bg-[#29292f] px-4 py-2 hover:bg-[#38383f]">PLAYER AREA</Link>
            <Link href="/submit" className="rounded-lg bg-[#29292f] px-4 py-2 hover:bg-[#38383f]">SUBMIT RECORD</Link>
          </nav>
        </header>
        <section className="mb-6 rounded-xl border border-white/10 bg-[#1b1b20] p-3 sm:p-6">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-ihps-400">ihPS competitive rankings</p>
          <h1 className="mt-1 text-2xl font-black sm:text-4xl">PLAYER LEADERBOARDS</h1>
          <p className="mt-3 text-sm text-gray-400">Points update automatically when records are accepted or rejected and when levels change positions.</p>
          <div className="mt-5 grid grid-cols-3 gap-1.5 sm:gap-3">
            {boards.map(b => <button key={b.id} onClick={() => { setBoard(b.id); setPage(1); }}
              className={`min-w-0 rounded-lg border px-2 py-3 text-center transition sm:px-4 sm:py-4 sm:text-left ${board === b.id ? "border-ihps-500 bg-ihps-500/15" : "border-white/10 bg-[#111115] hover:bg-white/5"}`}>
              <span className={`block text-[10px] font-black sm:text-sm ${board === b.id ? "text-ihps-400" : "text-white"}`}>{b.title}</span>
              <span className="mt-1 hidden text-xs text-gray-400 sm:block">{b.description}</span>
            </button>)}
          </div>
          <label className="mt-5 block text-xs font-bold text-gray-300">SEARCH PLAYERS
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search usernames or display names..." className="mt-2 block w-full rounded-lg border border-white/15 bg-[#111115] px-4 py-3 text-sm text-white outline-none focus:border-ihps-500" />
          </label>
        </section>
        {!search.trim()&&leaders.length>0&&<section className="mb-5"><div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-black tracking-widest text-gray-300">TOP PLAYERS</h2><span className="text-xs text-gray-500">{activeBoard.title}</span></div><div className="grid grid-cols-3 items-stretch gap-2 sm:gap-4">{leaders.map((p,i)=><Link key={p.user_id} href={`/players/${encodeURIComponent(p.username)}`} className={`min-w-0 rounded-xl border p-2 text-center sm:p-5 ${i===0?"border-amber-500/40 bg-[#28221b]":i===1?"border-slate-400/30 bg-[#202229]":"border-orange-800/40 bg-[#251e1c]"}`}><p className={`text-xs font-black sm:text-sm ${["text-amber-300","text-slate-300","text-orange-400"][i]}`}>#{i+1}</p><div className="mx-auto my-2 flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-[#101014] text-xl sm:h-20 sm:w-20">{safeAvatar(p.avatar_url)?<img src={safeAvatar(p.avatar_url)!} alt="" className="h-full w-full object-cover"/>:flag(p.country_code)}</div><p className="truncate text-xs font-black sm:text-lg">{p.display_name?.trim()||p.username} {flag(p.country_code)}</p><p className="truncate text-[10px] text-gray-400 sm:text-xs">@{p.username}</p><p className="mt-2 break-all text-sm font-black tabular-nums sm:text-2xl">{points(p[column])}</p><p className="text-[10px] text-gray-400">POINTS</p></Link>)}</div></section>}
        {myScore&&<Link href="/profile" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ihps-500/40 bg-ihps-500/10 p-4"><div><p className="text-xs font-bold text-ihps-400">YOUR POSITION</p><p className="text-xl font-black">{myRank===null?"—":"#"+myRank} <span className="text-sm font-normal text-gray-300">{myScore.display_name||myScore.username}</span></p></div><div className="text-right"><p className="text-xl font-black tabular-nums">{points(myScore[column])}</p><p className="text-xs text-gray-400">View player area →</p></div></Link>}
        <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1b1b20]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div><h2 className="text-xl font-black">{activeBoard.title} RANKINGS</h2><p className="mt-1 text-xs text-gray-400">{activeBoard.description}</p></div>
            <span className="text-sm font-bold text-ihps-400">{loading ? "Loading..." : `${count.toLocaleString()} players`}</span>
          </div>
          {error ? <p className="p-6 text-red-300" role="alert">Unable to load rankings: {error}. Did you run ihps_live_points.sql?</p>
            : loading ? <p className="p-8 text-gray-400">Loading rankings...</p>
            : players.length === 0 ? <p className="p-8 text-gray-400">No players found.</p>
            : <div className="divide-y divide-white/5"><div className="hidden grid-cols-[minmax(0,1fr)_150px_150px] gap-4 bg-[#151519] px-6 py-3 text-xs font-bold text-gray-400 md:grid"><span>RANK / PLAYER</span><span className="text-right">RECORDS</span><span className="text-right">POINTS</span></div>
              {players.map((p, index) => <Link key={p.user_id} href={`/players/${encodeURIComponent(p.username)}`}
                className={`flex min-w-0 items-center gap-2 px-2 py-3 transition hover:bg-white/5 sm:gap-4 sm:px-6 ${p.user_id===userId?"bg-ihps-500/10":""}`}>
                <span className={`w-8 shrink-0 text-center text-xs font-black sm:w-12 sm:text-lg ${page === 1 && index < 3 ? "text-ihps-400" : "text-gray-500"}`}>{search.trim()?(rankMap[p.user_id]?"#"+rankMap[p.user_id]:"—"):"#"+((page-1)*PAGE_SIZE+index+1)}</span>
                <div className="flex h-9 w-9 sm:h-12 sm:w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#111115] text-2xl">
                  {safeAvatar(p.avatar_url) ? <img src={safeAvatar(p.avatar_url)!} alt="" className="h-full w-full object-cover" /> : flag(p.country_code)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-1"><span className="truncate text-sm font-black sm:text-base">{p.display_name?.trim() || p.username}</span><span>{flag(p.country_code)}</span>{p.user_id === userId && <span className="rounded bg-ihps-500/15 px-2 py-0.5 text-[10px] font-black text-ihps-400">YOU</span>}</div>
                  <p className="truncate text-xs text-gray-400">@{p.username}{p.region ? ` · ${p.region}` : ""}</p>
                  <p className="mt-1 text-[10px] text-gray-400 md:hidden">{board==="overall"?`${p.demon_records} D · ${p.challenge_records} C`: `${board==="demon"?p.demon_records:p.challenge_records} records`}</p>
                </div>
                <div className="hidden w-[134px] shrink-0 text-right text-sm text-gray-300 md:block">{board==="overall"?`${p.demon_records} D · ${p.challenge_records} C`:board==="demon"?p.demon_records:p.challenge_records}</div><div className="shrink-0 text-right md:w-[134px]"><div className="text-sm font-black tabular-nums text-ihps-400 sm:text-lg">{points(p[column as keyof Pick<Player, "overall_points" | "demon_points" | "challenge_points">])}</div><div className="text-[9px] font-bold uppercase text-gray-400 sm:text-[11px]">{board} pts</div></div>
                <span className="hidden font-black text-ihps-400 sm:block">›</span>
              </Link>)}
            </div>}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-3 py-4 text-xs sm:px-5 sm:text-sm">
            <span className="text-gray-400">{count ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, count)} of ${count}` : "No players"}</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1 || loading} onClick={() => setPage(p => Math.max(1, p - 1))} className="rounded-lg bg-[#303037] px-4 py-2 font-bold disabled:opacity-30">← Previous</button>
              <span className="px-2 font-bold">{page} / {totalPages}</span>
              <button disabled={page >= totalPages || loading} onClick={() => setPage(p => p + 1)} className="rounded-lg bg-[#303037] px-4 py-2 font-bold disabled:opacity-30">Next →</button>
            </div>
          </footer>
        </section>
      </div>
    </main>
  );
}
