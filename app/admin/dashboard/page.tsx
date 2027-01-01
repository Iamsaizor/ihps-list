"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type StaffAccess = { is_founder: boolean; list_id: string };
type ListRow = { id: string; name: string };
type Tile = { title: string; detail: string; href: string; icon: string; badge?: string };

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [founder, setFounder] = useState(false);
  const [owner,setOwner]=useState(false);
  const [administrator,setAdministrator]=useState(false);
  const [moderatedLists, setModeratedLists] = useState<string[]>([]);
  const [listNames, setListNames] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (!alive) return;
      if (authError || !authData.user) {
        setSignedIn(false);
        setLoading(false);
        return;
      }
      setSignedIn(true);
      const [accessResult, listsResult, grantsResult] = await Promise.all([
        supabase.rpc("ihps_my_staff_access"),
        supabase.from("lists").select("id,name"),
        supabase.from("ihps_tag_staff_grants").select("tag").eq("user_id",authData.user.id).eq("tag","Administrator"),
      ]);
      if (!alive) return;
      if (accessResult.error) {
        setError(accessResult.error.message);
        setLoading(false);
        return;
      }
      const access = (accessResult.data ?? []) as StaffAccess[];
      const lists = (listsResult.data ?? []) as ListRow[];
      const isFounder = access.some((row) => row.is_founder);
      const ids = [...new Set(access.map((row) => row.list_id))];
      setFounder(isFounder);
      setOwner(authData.user.id==="f4ce8a9d-4c39-4a26-9ad7-60470952a874");
      setAdministrator(!grantsResult.error && Boolean(grantsResult.data?.length));
      setModeratedLists(ids);
      setListNames(lists.filter((list) => ids.includes(list.id)).map((list) => list.name));
      if (listsResult.error) setError(listsResult.error.message);
      setLoading(false);
    }
    void load();
    return () => { alive = false; };
  }, []);

  const tiles: Tile[] = [
    ...(founder ? [{
      title: "LIST MANAGEMENT", detail: "Add, edit, delete and reorder levels across the ihPS lists.",
      href: "/admin", icon: "▤", badge: "FOUNDER",
    }] : []),
    ...(founder || moderatedLists.length ? [{
      title: "SUBMISSION REVIEWS", detail: "Review records, reverse decisions and view moderation history for your assigned lists.",
      href: "/admin/submissions", icon: "✓", badge: founder ? "ALL LISTS" : "ASSIGNED LISTS",
    }] : []),
    ...(founder || listNames.some((name) => name.toLowerCase().includes("impossible")) ? [{
      title: "IMPOSSIBLE LEVEL REVIEWS",
      detail: "Review bot-verified ILL level submissions, request macro files and evidence, and approve levels for manual placement.",
      href: "/admin/impossible-submissions", icon: "◇", badge: "ILL STAFF",
    }] : []),
    ...(founder ? [{
      title: "STAFF MANAGEMENT", detail: "Promote or remove moderators and assign their list-review permissions.",
      href: "/admin/staff", icon: "♛", badge: "FOUNDERS ONLY",
    }] : []),
    ...(owner || administrator ? [{title:"AVATAR MODERATION",detail:"Review and remove player profile pictures.",href:"/admin/avatar-moderation",icon:"◎"},{title:"ARTWORK MODERATION",detail:"Review profile banners and backgrounds.",href:"/admin/artwork-moderation",icon:"▧"}] : []),
    ...(owner ? [{title:"STAFF PROFILE TAGS",detail:"Manage staff profile titles.",href:"/admin/founder-tags",icon:"◇"}] : []),
  ];
  const role=owner?"Owner":founder?"Founder":administrator?"Administrator":"List Moderator";
  const accent=owner?"#d9b66a":founder?"#e77986":administrator?"#b49be3":"#8ab4e5";

  return (
    <main className="min-h-screen bg-[#101014] px-3 py-5 sm:px-6 sm:py-8 text-white">
      <div className="mx-auto max-w-6xl min-w-0">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <Link href="/" className="text-3xl font-black text-[#C83242]">ihPS</Link>
            <h1 className="mt-2 text-xl sm:text-3xl font-black tracking-tight">{loading?"Administration":tiles.length?`${role} Dashboard`:"Administration"}</h1>
            <p className="mt-1 text-sm text-[#a4a6b7]">ihPS staff workspace</p>
          </div>
          <Link href="/" className="rounded-lg bg-[#26262d] px-4 py-2 text-sm font-bold hover:bg-[#36363f]">← VIEW LISTS</Link>
        </header>

        {loading ? (
          <div className="rounded-xl border border-white/10 bg-[#1b1b21] p-6 text-[#a4a6b7]">Checking staff permissions…</div>
        ) : !signedIn ? (
          <section className="rounded-xl border border-white/10 bg-[#1b1b21] p-7">
            <h2 className="text-xl font-black">STAFF LOGIN REQUIRED</h2>
            <p className="mt-2 text-sm text-[#a4a6b7]">Sign in with your ihPS account to see your authorized tools.</p>
            <Link href="/admin/staff/login" className="mt-5 inline-block rounded-lg bg-[#C83242] px-5 py-3 font-bold text-white">STAFF LOGIN →</Link>
          </section>
        ) : error ? (
          <div className="rounded-xl border border-red-700/60 bg-red-950/20 p-5 text-red-300">Unable to load staff access: {error}</div>
        ) : !tiles.length ? (
          <section className="rounded-xl border border-white/10 bg-[#1b1b21] p-7">
            <h2 className="text-xl font-black">NO STAFF PERMISSIONS</h2>
            <p className="mt-2 text-sm text-[#a4a6b7]">Your account does not have administrative access.</p>
            <Link href="/profile" className="mt-5 inline-block text-[#C83242] hover:underline">Return to player area →</Link>
          </section>
        ) : (
          <>
            <section className="mb-5 rounded-xl border border-white/10 bg-[#1b1b21] p-4 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-widest" style={{color:accent}}>{role} workspace</p>
              <h2 className="mt-2 text-xl font-bold">Administration overview</h2>
              <p className="mt-1 text-sm text-gray-400">{founder?"All list management and review permissions.":moderatedLists.length?"Assigned list reviews and authorized tools.":"Authorized profile moderation tools."}</p>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {[[ "Available tools",tiles.length],["List access",founder?"All":moderatedLists.length],["Role",role]].map(([k,v])=><div key={k} className="min-w-0 rounded-lg bg-[#101014] p-3"><p className="text-xs text-gray-400">{k}</p><p className="mt-1 break-words text-lg font-bold">{v}</p></div>)}
              </div>
              {!founder&&listNames.length>0&&<div className="mt-4 flex flex-wrap gap-2">{listNames.map(n=><span key={n} className="rounded bg-[#29292f] px-2 py-1 text-xs">{n}</span>)}</div>}
            </section>
            <div className="grid min-w-0 gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
              <aside className="hidden rounded-xl border border-white/10 bg-[#1b1b21] p-3 lg:block"><p className="mb-3 px-2 text-xs font-bold uppercase text-gray-400">Workspace</p>{tiles.map(t=><Link key={t.href} href={t.href} className="block rounded-lg px-2 py-3 text-sm hover:bg-[#29292f]">{t.title}</Link>)}</aside>
              <div className="min-w-0 space-y-5">{[{title:"List operations",match:(t:Tile)=>["/admin","/admin/submissions","/admin/impossible-submissions"].includes(t.href)},{title:"Staff and community",match:(t:Tile)=>!["/admin","/admin/submissions","/admin/impossible-submissions"].includes(t.href)}].map(g=>{const items=tiles.filter(g.match);return items.length>0&&<section key={g.title}><h2 className="mb-3 text-sm font-bold text-gray-300">{g.title}</h2><div className="grid gap-2 sm:grid-cols-2">{items.map(t=><Link key={t.href} href={t.href} className="flex min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-[#1b1b21] p-3 hover:border-[#C83242]"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#101014] text-xl" style={{color:accent}}>{t.icon}</span><div className="min-w-0 flex-1"><h3 className="text-sm font-bold">{t.title}</h3><p className="mt-1 text-xs leading-5 text-gray-400">{t.detail}</p></div><span className="shrink-0 text-gray-400">›</span></Link>)}</div></section>})}</div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
