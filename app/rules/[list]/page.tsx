import Link from "next/link";
import { notFound } from "next/navigation";

type Rule = { title: string; description: string };
type Section = { heading: string; rules: Rule[] };
type ListRules = { title: string; subtitle: string; sections: Section[] };

const RULES: Record<string, ListRules> = {
  "records": {
  "title": "Record Submission Guidelines",
  "subtitle": "Official evidence and legitimacy requirements for Demon and Challenge List records.",
  "sections": [
    {
      "heading": "General Eligibility",
      "rules": [
        {
          "title": "Eligible lists",
          "description": "Only Demon and Challenge List records use these rules. ILL records have separate guidelines. Future Demon List records cannot be submitted."
        },
        {
          "title": "Legitimacy",
          "description": "Records must be legitimate, continuous attempts from 0% on the approved gameplay version."
        },
        {
          "title": "Submission tiers",
          "description": "Tier 1 applies to positions 1–5; Tier 2 applies to positions 6 and below, based on placement at submission."
        },
        {
          "title": "Duplicate records",
          "description": "An existing accepted 100% completion prevents another scoring submission on that level."
        },
        {
          "title": "Completion requirements",
          "description": "Challenge records must reach 100%. Demon partials qualify for points at the designated list percentage."
        }
      ]
    },
    {
      "heading": "Tier 1 Evidence",
      "rules": [
        {
          "title": "Completion video",
          "description": "Provide footage of the successful attempt."
        },
        {
          "title": "Preceding attempts",
          "description": "At least one failed attempt immediately preceding the successful run is strongly recommended. If none is shown, provide footage from a previous session on the same level."
        },
        {
          "title": "Endscreen and menu",
          "description": "Show the full completion endscreen without interruption. Exiting to the level menu is strongly recommended, not mandatory. For partial records, show the achieved progress."
        },
        {
          "title": "Raw footage",
          "description": "Provide downloadable original, unedited footage recorded with OBS Studio, NVIDIA ShadowPlay or AMD Software. Medal is not accepted as primary Tier 1 raw footage."
        },
        {
          "title": "Audible clicks",
          "description": "Every physical click or tap must be clearly audible."
        },
        {
          "title": "Video quality",
          "description": "Aim for smooth, readable 720p / 60 FPS. Persistent freezes or lag may result in rejection."
        },
        {
          "title": "Cheat indicator",
          "description": "Keep a visible cheat indicator throughout the run."
        }
      ]
    },
    {
      "heading": "Tier 2 Evidence",
      "rules": [
        {
          "title": "Winning attempt",
          "description": "Only the successful attempt is required."
        },
        {
          "title": "Level identification",
          "description": "The level dropdown must be visible. Exiting to the level menu is recommended but not required."
        },
        {
          "title": "Endscreen",
          "description": "Show the completion endscreen, or achieved progress for a partial."
        },
        {
          "title": "Audible clicks",
          "description": "Clicks or taps must be audible, with more relaxed volume requirements."
        },
        {
          "title": "Cheat indicator",
          "description": "A visible cheat indicator is mandatory. Contact staff for an alternative if needed."
        },
        {
          "title": "Raw footage",
          "description": "Not universally required, but may be requested."
        }
      ]
    },
    {
      "heading": "Private Copies",
      "rules": [
        {
          "title": "Disclosure",
          "description": "Disclose use of a private copy and provide its level ID."
        },
        {
          "title": "Exact copy",
          "description": "Provide the exact copy used during the successful attempt alongside the submission."
        },
        {
          "title": "Preservation",
          "description": "Do not modify or delete the copy until review concludes."
        },
        {
          "title": "Inspection",
          "description": "Disclose gameplay-affecting changes. Staff may compare the copy with the official version."
        },
        {
          "title": "Late copies",
          "description": "Copies may be provided afterward, but the submission will not receive review priority and may take considerably longer."
        },
        {
          "title": "Missing evidence",
          "description": "Failure to provide a requested copy may result in rejection if legitimacy cannot otherwise be established."
        }
      ]
    },
    {
      "heading": "Modifications and Anti-Cheat",
      "rules": [
        {
          "title": "Permitted modifications",
          "description": "CBF, FPS bypass and non-gameplay-altering quality-of-life modifications are permitted under the applicable 240 TPS rules."
        },
        {
          "title": "Prohibited assistance",
          "description": "Bots, macros, noclip, speedhacks, altered hitboxes, TPS bypass and other illegitimate assistance are prohibited."
        },
        {
          "title": "Disclosure",
          "description": "Accurately disclose device, mod menu and relevant settings."
        },
        {
          "title": "Evidence integrity",
          "description": "Do not manipulate footage to misrepresent gameplay or conceal relevant evidence."
        },
        {
          "title": "Additional evidence",
          "description": "Staff may request original recordings, previous sessions, input recordings or technical settings at any tier."
        },
        {
          "title": "Retention",
          "description": "Retain original evidence until review concludes."
        }
      ]
    },
    {
      "heading": "Competitive Scoring",
      "rules": [
        {
          "title": "Full completions",
          "description": "Accepted 100% records award the full level value."
        },
        {
          "title": "Partial completions",
          "description": "Qualifying Demon List partials award 50% of the current level value; below the designated threshold awards zero."
        },
        {
          "title": "Point formula",
          "description": "For rank r in a list of N levels, points = 25 + 475 × ((N − r)/(N − 1))^1.5, rounded to two decimals. A one-level list awards 500 points."
        },
        {
          "title": "Non-stacking",
          "description": "Only the highest-scoring accepted record per player per level counts."
        },
        {
          "title": "Dynamic scoring",
          "description": "Points adjust retroactively as list placements and sizes change."
        },
        {
          "title": "Leaderboards",
          "description": "Demon and Challenge points count toward their respective leaderboards and combined overall leaderboard."
        }
      ]
    },
    {
      "heading": "Exceptions",
      "rules": [
        {
          "title": "Recording failure",
          "description": "A corrupted or full local recording may be replaced by a stream VOD only if clicks are exceptionally clear and staff unanimously approve."
        },
        {
          "title": "Hardware limitations",
          "description": "480p / 30 FPS may be allowed with evidence of hardware limits and clear raw clicks."
        },
        {
          "title": "Trusted players",
          "description": "Staff may excuse minor technical errors based on a proven history of legitimate top-level completions."
        },
        {
          "title": "Livestreams",
          "description": "Top 5 stream VODs may supplement evidence; simultaneous local OBS raw footage is still required unless an exception is approved."
        },
        {
          "title": "Approval",
          "description": "Exceptions are assessed individually and are never automatic."
        }
      ]
    },
    {
      "heading": "Review and Enforcement",
      "rules": [
        {
          "title": "Acceptance",
          "description": "Only accepted records contribute points."
        },
        {
          "title": "Review priority",
          "description": "Missing private copies and additional evidence requests may delay review."
        },
        {
          "title": "Independent review",
          "description": "Questionable records may require multiple moderators to review them."
        },
        {
          "title": "Rejection",
          "description": "Records may be rejected when mandatory requirements are not met or legitimacy cannot be established."
        },
        {
          "title": "Reevaluation",
          "description": "Accepted records may be reopened when credible new evidence emerges."
        },
        {
          "title": "Reversal",
          "description": "Revoking acceptance removes the associated scoring contribution."
        },
        {
          "title": "Appeals",
          "description": "Players may appeal with additional evidence."
        }
      ]
    },
    {
      "heading": "Privacy and Confidentiality",
      "rules": [
        {
          "title": "Confidential evidence",
          "description": "Private submission evidence and incidental personal information must be kept confidential."
        },
        {
          "title": "Restricted access",
          "description": "Only authorized staff involved in review may access private evidence."
        },
        {
          "title": "Impartiality",
          "description": "Personal information unrelated to legitimacy must not influence review."
        },
        {
          "title": "Reporting",
          "description": "Report unauthorized disclosure to senior administration."
        },
        {
          "title": "Staff obligations",
          "description": "Reviewers are subject to the Staff Conduct & Confidentiality Agreement, including its safety and legal reporting exceptions."
        }
      ]
    }
  ]
},
  "staff": {
  "title": "Staff Conduct & Confidentiality",
  "subtitle": "Professional standards for staff handling submissions, evidence and list decisions.",
  "sections": [
    {
      "heading": "Staff Responsibilities",
      "rules": [
        {
          "title": "Professional conduct",
          "description": "Treat players respectfully and use staff privileges only for authorized duties."
        },
        {
          "title": "Accountability",
          "description": "Explain review decisions and escalate issues outside your authority."
        }
      ]
    },
    {
      "heading": "Confidentiality Agreement",
      "rules": [
        {
          "title": "Confidential information",
          "description": "Personal information incidentally disclosed through raw footage, private communications or investigations must remain confidential."
        },
        {
          "title": "Authorized access",
          "description": "Access evidence only for legitimate assigned staff duties."
        },
        {
          "title": "Prohibited disclosure",
          "description": "Do not publicly disclose, distribute, reproduce, ridicule or exploit confidential information."
        },
        {
          "title": "Exceptions",
          "description": "Appropriate reporting of suspected criminal activity, abuse, credible threats, serious safety concerns or legally required disclosures is permitted. Use appropriate channels rather than public circulation."
        },
        {
          "title": "Continuing obligations",
          "description": "Confidentiality continues after resignation, demotion or removal."
        }
      ]
    },
    {
      "heading": "Evidence Handling",
      "rules": [
        {
          "title": "Retention",
          "description": "Do not retain unnecessary personal copies of confidential evidence after review concludes."
        },
        {
          "title": "Secure handling",
          "description": "Do not share private evidence links with unauthorized people."
        }
      ]
    },
    {
      "heading": "Conflicts of Interest",
      "rules": [
        {
          "title": "Disclosure",
          "description": "Disclose conflicts and recuse yourself when impartial review is not possible."
        }
      ]
    },
    {
      "heading": "Impartiality",
      "rules": [
        {
          "title": "Fair review",
          "description": "Apply the same published requirements regardless of personal relationships or unrelated private information."
        }
      ]
    },
    {
      "heading": "Abuse of Authority",
      "rules": [
        {
          "title": "Misuse",
          "description": "Do not use staff access to harass, intimidate or gain personal advantage."
        }
      ]
    },
    {
      "heading": "Internal Investigations",
      "rules": [
        {
          "title": "Reporting",
          "description": "Report suspected staff misconduct to senior administration; restrict investigation access to authorized staff."
        }
      ]
    },
    {
      "heading": "Disciplinary Action",
      "rules": [
        {
          "title": "Confidentiality breaches",
          "description": "Unauthorized disclosure is grounds for immediate removal from the List Team and permanent revocation of staff privileges."
        }
      ]
    },
    {
      "heading": "Removal and Resignation",
      "rules": [
        {
          "title": "Access revocation",
          "description": "Remove staff access when duties end; confidentiality obligations remain."
        }
      ]
    }
  ]
},
  "demon": { title: "THE HARDEST DEMONS LIST", subtitle: "Rated, verified Extreme Demons — ranked from hardest to easiest.", sections: [
    { heading: "Placement Guidelines", rules: [
      { title: "Verification", description: "Every level must be legitimately verified from 0% to 100% and uploaded to ihPS." },
      { title: "Extreme Demon Rating", description: "Every ranked level MUST have an official Extreme Demon rating on ihPS. Unrated levels and levels rated below Extreme Demon are ineligible." },
      { title: "Minimum Length", description: "Levels must be at least 30 seconds long. Levels lasting 0–29 seconds belong on the Challenge List." },
      { title: "Comprehensive Ranking", description: "The Demon List attempts to rank every rated, legitimately verified Extreme Demon on the server. There is no additional difficulty cutoff." },
      { title: "No Submission Required", description: "Qualifying levels may be added by staff without a request or formal submission from the creator." },
      { title: "Two-Player Levels", description: "Two-player levels are judged by their difficulty when completed solo, controlling both players." },
      { title: "Official Version", description: "The evaluated gameplay must correspond to the verified and rated version." },
    ] },
    { heading: "Gameplay and Physics", rules: [
      { title: "Fair Gameplay", description: "Levels must be skill-based and cannot rely on unavoidable RNG, pure luck, or game-breaking mechanics." },
      { title: "Vanilla 240 TPS", description: "Levels must be possible under standard 240 TPS physics. TPS bypass cannot be required." },
      { title: "Permitted Modifications", description: "CBF and FPS bypass are permitted as long as the level remains possible at 240 TPS." },
      { title: "Human Feasibility", description: "All required inputs must be legitimately executable by a human." },
      { title: "Difficult Mechanics", description: "Frame-perfect timings, memory, high CPS, and unusual mechanics are allowed if deterministic and legitimately achievable." },
      { title: "No Cheats for Verification", description: "Macros, bots, noclip, speedhacks, hitbox edits, and other illegitimate assistance cannot be used to verify a level." },
    ] },
    { heading: "Originality and Ranking", rules: [
      { title: "Buffed Versions", description: "Separate copies or buffed edits must feature significantly altered gameplay to qualify for independent ranking." },
      { title: "Easier Routes", description: "A legitimate easier route must be considered when evaluating difficulty." },
      { title: "Full-Level Difficulty", description: "Rankings reflect the difficulty of completing 0–100%, including consistency, endurance, chokepoints, and transitions." },
      { title: "Difficulty Evidence", description: "Staff may consider victor opinions, legitimate runs, and other evidence. Attempt counts alone do not decide placement." },
      { title: "No Separate Quality Control", description: "Official Extreme Demon rating already fulfills the list's quality requirement; no additional decoration review is imposed." },
    ] },
    { heading: "Updates and Removal", rules: [
      { title: "Gameplay Changes", description: "Major buffs or nerfs may require reverification and reranking." },
      { title: "Cosmetic Changes", description: "Decoration-only and optimization updates are generally acceptable if gameplay remains equivalent." },
      { title: "Invalid Verification", description: "A level with a proven illegitimate verification may be suspended or removed until legitimately reverified." },
      { title: "Loss of Rating", description: "A level that no longer has an official Extreme Demon rating is ineligible." },
      { title: "Rule Violations", description: "Staff may review or remove levels that violate eligibility requirements and should explain the reason." },
    ] },
  ] },
  "challenge": { title: "THE HARDEST CHALLENGES LIST", subtitle: "Complete, short-form tests of skill — not unfinished Demon layouts.", sections: [
    { heading: "Placement Guidelines", rules: [
      { title: "Verification", description: "Challenges must be legitimately verified from 0% to 100% and uploaded to ihPS." },
      { title: "Length and Classification", description: "Challenges MUST be 0–29 seconds long and classified Tiny or Short. At 30 seconds or longer, a level belongs under Demon List eligibility rules." },
      { title: "No Submission Required", description: "Staff may add eligible challenges without a formal submission." },
      { title: "Two-Player Challenges", description: "Two-player challenges are evaluated by solo difficulty." },
    ] },
    { heading: "Challenge Identity", rules: [
      { title: "Standalone Challenge", description: "Gameplay must be deliberately designed as a complete, self-contained challenge with a clear beginning and ending." },
      { title: "Not an Unfinished Layout", description: "An unfinished Extreme Demon layout, abandoned fragment, or arbitrary slice of a longer level is not a challenge merely because it is short and difficult." },
      { title: "Layouts Are Allowed", description: "Decoration is not mandatory. A complete, intentional layout challenge can qualify." },
      { title: "Any Gamemode", description: "Challenges may use any gamemode or combination; they do not have to be wave spam or timing-only." },
      { title: "Gameplay Quality", description: "The sequence must function as a deliberate challenge rather than a random collection of obstacles." },
    ] },
    { heading: "Physics and Legitimacy", rules: [
      { title: "Fair Gameplay", description: "No unavoidable RNG, pure luck, or broken mechanics." },
      { title: "240 TPS", description: "Must be possible at vanilla 240 TPS; TPS bypass is prohibited." },
      { title: "CBF and FPS Bypass", description: "Both are permitted if 240 TPS physics remain unchanged." },
      { title: "Legitimate Verification", description: "No macros, bots, noclip, speedhacks, or other cheats during verification." },
      { title: "Precision", description: "Frame-perfect timings and high CPS are allowed when humanly achievable." },
    ] },
    { heading: "Ranking and Maintenance", rules: [
      { title: "Originality", description: "Minor buffs or near-identical copies are not independently eligible without substantial gameplay changes." },
      { title: "Difficulty", description: "Rank by the difficulty of completing the entire challenge in one legitimate attempt." },
      { title: "Easier Routes", description: "Legitimate easier methods must be considered." },
      { title: "Updates", description: "Significant gameplay changes may require reverification or reranking." },
      { title: "Removal", description: "Invalid verification, failure to meet challenge identity, length violations, or other rule breaches may result in removal." },
    ] },
  ] },
  "impossible": { title: "THE HARDEST IMPOSSIBLE LEVELS LIST", subtitle: "Mandatory level submissions, successful bot proof, and technical quality control.", sections: [
    { heading: "Level Submission and Eligibility", rules: [
      { title: "Mandatory Submission", description: "The ILL is the only ihPS list requiring formal level submission." },
      { title: "Creator's Bot Proof", description: "Creators MUST successfully bot their own levels from 0% to 100% and submit convincing proof. Staff are not obligated to bot them." },
      { title: "Minimum Length", description: "Levels must be at least 30 seconds long." },
      { title: "Actual Bot-Verifiability", description: "The level must be completable by a real bot under a declared, reproducible setup. Mathematical possibility alone does not qualify." },
      { title: "Uploaded Level", description: "The level must be uploaded to ihPS for review." },
      { title: "Human Verification", description: "A human completion is not required; the list is for levels beyond realistic human capabilities." },
    ] },
    { heading: "Technical Standards", rules: [
      { title: "TPS and FPS Bypass", description: "TPS and FPS bypass are permitted; levels need not work at vanilla 240 TPS." },
      { title: "No Arbitrary CPS Cap", description: "There is no fixed CPS ceiling, but the required inputs must actually be executable by the claimed botting setup." },
      { title: "Swift Clicks", description: "Swift clicks and dense within-frame input sequences are allowed when demonstrably executable." },
      { title: "Advanced Mechanics", description: "Macrobuffs, alignments, MINUSwave, counters, snaps, and complex trigger systems are permitted when valid and reproducible." },
      { title: "Declared Conditions", description: "Required TPS, FPS, input methods, tools, and relevant technical settings must be documented." },
      { title: "Engine Integrity", description: "Levels cannot rely on impossible game states, falsified behavior, or input requirements beyond their actual botting setup." },
    ] },
    { heading: "Quality Control", rules: [
      { title: "Meaningful Effort", description: "A level must demonstrate meaningful effort in decoration, gameplay design, or technical innovation." },
      { title: "Minimal Decoration", description: "Layout-style or minimalist levels can qualify if the technical design or gameplay is sufficiently innovative." },
      { title: "Originality", description: "Simple hyperbuffed copies, repetitive input inflation, and minimally altered versions may be rejected." },
      { title: "Functional Gameplay", description: "The level must run and behave consistently under its documented conditions." },
      { title: "No Decoration Rating Requirement", description: "ILL quality control is independent of ihPS's normal rating standards." },
    ] },
    { heading: "Ranking and Review", rules: [
      { title: "Overall Difficulty", description: "Consider input complexity, timing precision, CPS, swift clicks, botting difficulty, and estimated hypothetical human difficulty." },
      { title: "No Single Metric", description: "Neither CPS nor botting difficulty alone determines placement." },
      { title: "Macro File Requests", description: "ILL staff may request a macro file for any submitted or listed level to test its completion themselves." },
      { title: "Failed Macro Playback", description: "If a submitted macro fails when staff replay it, this does NOT automatically justify rejecting or removing the level. Macros may break due to differences in setup, playback behavior, or other technical issues. Staff must review the circumstances and may request additional evidence." },
      { title: "Additional Verification Evidence", description: "Staff may request raw bot footage, input logs, macro files, technical settings, or other evidence when reviewing a level." },
      { title: "Invalid Proof", description: "A level with fabricated or invalid bot proof is ineligible until valid evidence is supplied." },
      { title: "Human Completion", description: "If legitimately completed by a human, its ILL eligibility is reviewed and it may be considered for the Demon List if rated." },
      { title: "TPLL Distinction", description: "Unbottable but mathematically possible levels belong to the separate TPLL category, not the ILL." },
    ] },
  ] },
  "impossible-records": { title: "IMPOSSIBLE LIST RECORD RULES", subtitle: "Human-only progress records on bot-verified impossible levels.", sections: [
    { heading: "Record Eligibility", rules: [
      { title: "Human-Only Records", description: "Every record must be achieved by a human player using their own inputs. Bots, macros, and automated inputs are prohibited for record attempts." },
      { title: "No Minimum Progress", description: "There is no minimum percentage required. Even progress as small as 0.05% can qualify." },
      { title: "Must Beat the Current Record", description: "A submission must exceed the highest accepted human progress record for that level at the time of submission. Equal or lower progress is ineligible." },
      { title: "Listed Level", description: "Records must be achieved on an officially recognized ILL level using its approved gameplay version." },
    ] },
    { heading: "Gameplay Legitimacy", rules: [
      { title: "Manual Inputs", description: "All inputs must be performed by the player without automation or bot assistance." },
      { title: "Permitted Bypass", description: "CBF, FPS bypass, and TPS bypass may be used when consistent with the ILL's applicable technical rules." },
      { title: "No Gameplay Cheats", description: "Noclip, speedhacks, macros, bots, hitbox modifications, and other illegitimate gameplay assistance are prohibited." },
      { title: "From Zero", description: "Progress must come from a continuous, legitimate attempt starting at 0%. Practice mode, start positions, checkpoints, and segmented runs do not qualify." },
    ] },
    { heading: "Evidence and Integrity", rules: [
      { title: "Video Evidence", description: "Submissions must include footage clearly showing the level and claimed progress." },
      { title: "Authentic Footage", description: "Cuts, splices, or alterations that misrepresent the attempt are prohibited." },
      { title: "Raw Footage", description: "Staff may request original footage and additional evidence when reviewing suspicious or disputed records." },
      { title: "Human Input Evidence", description: "Staff may request evidence supporting the legitimacy of the player's manual inputs." },
    ] },
    { heading: "Record Management", rules: [
      { title: "Highest Accepted Progress", description: "Only a new highest accepted human progress record qualifies for a new submission; there is no general leaderboard of every player's lower progress." },
      { title: "Previous Records", description: "Superseded records may be retained for historical purposes without being shown as the current record." },
      { title: "Staff Review", description: "Staff review submitted records for eligibility, evidence quality, and legitimacy." },
      { title: "Rejection and Revocation", description: "Records may be rejected or revoked if they are illegitimate or inadequately supported." },
      { title: "Appeals", description: "Players may appeal rejected records by providing additional evidence." },
    ] },
  ] },
  "future-demon": { title: "THE FUTURE DEMONS LIST", subtitle: "Unverified, rate-worthy levels with realistic human verification prospects.", sections: [
    { heading: "Eligibility", rules: [
      { title: "Unverified", description: "The level must not already be legitimately verified." },
      { title: "Rate-Worthy", description: "The level must be sufficiently complete and polished to be considered rate-worthy in ihPS." },
      { title: "Minimum Length", description: "Levels must be at least 30 seconds long." },
      { title: "No Submission Required", description: "Staff may add qualifying levels without formal submission." },
      { title: "Complete Gameplay", description: "The level must have a complete playable sequence rather than an unfinished layout." },
      { title: "Human Feasibility", description: "Verification must be realistically achievable by a human." },
    ] },
    { heading: "Physics and Gameplay", rules: [
      { title: "240 TPS", description: "Must be possible at vanilla 240 TPS. TPS bypass is prohibited." },
      { title: "CBF and FPS Bypass", description: "Permitted as long as the physics requirement is preserved." },
      { title: "Fair Gameplay", description: "No unavoidable RNG, pure luck, or broken mechanics." },
      { title: "Originality", description: "Simple buffs or copies must feature substantial gameplay differences." },
    ] },
    { heading: "Verification Outlook", rules: [
      { title: "Approximate 12-Month Window", description: "Levels should reasonably be expected to receive legitimate verification within approximately 12 months." },
      { title: "Active Verifier", description: "An active verifier is not mandatory, but meaningful ongoing progress may receive priority." },
      { title: "Progress Evidence", description: "Staff may consider legitimate runs, timing analysis, and verifier progress." },
      { title: "Twelve-Month Review", description: "After 12 months without verification, staff review the level; removal is NOT automatic." },
    ] },
    { heading: "Rankings and Transfer", rules: [
      { title: "Estimated Rankings", description: "Placements are provisional estimates of eventual full-level difficulty." },
      { title: "Gameplay Updates", description: "Significant buffs or nerfs may require reevaluation." },
      { title: "No Record Submissions", description: "The Future Demon List does not accept records. Legitimate verification makes a level eligible for transfer to the Demon List once rated Extreme Demon." },
      { title: "After Verification", description: "Once verified, the level leaves the Future List; it may join the Demon List once rated Extreme Demon and otherwise eligible." },
      { title: "Removal", description: "Abandoned, demonstrably impossible, or no-longer-realistically-verifiable levels may be removed after review." },
    ] },
  ] },
};

const links = [
  { slug: "demon", label: "Demon List" },
  { slug: "challenge", label: "Challenge List" },
  { slug: "impossible", label: "ILL Placement" },
  { slug: "impossible-records", label: "ILL Records" },
  { slug: "future-demon", label: "Future List" },
  { slug: "records", label: "Record Submissions" },
  { slug: "staff", label: "Staff Conduct & Confidentiality" },
];

export function generateStaticParams() {
  return links.map(({ slug }) => ({ list: slug }));
}

export default async function RulesPage({ params }: { params: Promise<{ list: string }> }) {
  const { list } = await params;
  const data = RULES[list];
  if (!data) notFound();

  return (
    <main className="min-h-screen bg-[#101014] text-white">
      <header className="border-b border-[#303036] bg-[#17171b]">
        <div className="mx-auto flex max-w-[980px] items-center justify-between px-4 py-3">
          <Link href="/" className="text-[28px] font-black tracking-tight text-[#C83242]">ihPS</Link>
          <Link href="/" className="rounded-md border border-[#45454d] bg-[#27272d] px-4 py-2 text-xs font-bold transition hover:border-[#C83242]">← Back to Lists</Link>
        </div>
      </header>
      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-6 sm:px-6">
        <div className="mb-7">
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[.22em] text-[#C83242]">IHPS · OFFICIAL RULEBOOK</p>
          <h1 className="text-2xl font-black tracking-tight sm:text-4xl">{data.title}</h1>
          <p className="mt-2 text-sm text-[#cfa9ae]">{data.subtitle}</p>
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-[245px_minmax(0,1fr)]">
          <aside className="space-y-3 lg:sticky lg:top-5">
            <details className="rounded-lg border border-[#35353d] bg-[#1c1c21] p-3 lg:hidden">
              <summary className="cursor-pointer text-sm font-bold">{links.find(x=>x.slug===list)?.label}</summary>
              <nav className="mt-3 grid gap-1">{links.map(x=><Link key={x.slug} href={`/rules/${x.slug}`} className={`rounded px-2 py-2 text-sm ${x.slug===list?"bg-[#351e25] text-[#f18b98]":"text-gray-300"}`}>{x.label}</Link>)}</nav>
            </details>
            <nav className="hidden rounded-lg border border-[#35353d] bg-[#1c1c21] p-3 lg:block" aria-label="Rulebooks">
              {[["Placement guidelines",["demon","challenge","impossible","future-demon"]],["Record guidelines",["records","impossible-records"]],["Governance",["staff"]]].map(([heading,slugs])=><div key={String(heading)} className="mb-3"><p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">{heading}</p>{links.filter(x=>slugs.includes(x.slug)).sort((a,b)=>slugs.indexOf(a.slug)-slugs.indexOf(b.slug)).map(x=><Link key={x.slug} href={`/rules/${x.slug}`} aria-current={x.slug===list?"page":undefined} className={`block rounded px-2 py-2 text-sm ${x.slug===list?"bg-[#351e25] font-bold text-[#f18b98]":"text-gray-300 hover:bg-[#303037]"}`}>{x.label}</Link>)}</div>)}
            </nav>
            <details className="rounded-lg border border-[#35353d] bg-[#1c1c21] p-3">
              <summary className="cursor-pointer text-sm font-bold">Table of contents</summary>
              <nav className="mt-2 grid gap-1">{data.sections.map((section,i)=><a key={section.heading} href={`#section-${i+1}`} className="px-2 py-1.5 text-sm text-gray-300 hover:text-white"><span className="mr-2 text-[#f18b98]">{String(i+1).padStart(2,"0")}</span>{section.heading}</a>)}</nav>
            </details>
          </aside>
          <div className="min-w-0">
            {list==="records"&&<div className="mb-5 grid grid-cols-2 gap-2">{["Tier 1 · #1–5","Tier 2 · #6+"].map(t=><div key={t} className="rounded-lg border border-[#35353d] bg-[#202026] p-3 text-sm font-bold">{t}</div>)}<Link href="/submit" className="col-span-2 rounded-lg bg-[#C83242] p-3 text-center text-sm font-bold">Submit a record →</Link></div>}
            {["demon","challenge"].includes(list)&&<Link href="/rules/records" className="mb-4 block rounded-lg border border-[#35353d] p-3 text-sm text-[#f18b98]">View record submission guidelines →</Link>}
            {["records","impossible-records","impossible"].includes(list)&&<Link href="/rules/staff" className="mb-4 block text-sm text-[#f18b98]">Staff conduct & confidentiality →</Link>}
            {data.sections.map((section, sectionIndex) => (
              <section id={`section-${sectionIndex + 1}`} key={section.heading}
                className="mb-5 scroll-mt-6 overflow-hidden rounded-xl border border-[#35353d] bg-[#1c1c21]">
                <div className="border-b border-[#35353d] bg-[#202026] px-5 py-4">
                  <h2 className="text-base font-black sm:text-lg">
                    <span className="mr-3 text-[#C83242]">{String(sectionIndex + 1).padStart(2, "0")}.</span>
                    {section.heading}
                  </h2>
                </div>
                <ol className="divide-y divide-[#35353d]">
                  {section.rules.map((item, index) => (
                    <li key={item.title} id={`rule-${sectionIndex+1}-${index+1}`} className="flex scroll-mt-4 items-start gap-3 px-3 py-3 sm:px-5">
                      <a href={`#rule-${sectionIndex+1}-${index+1}`} className="shrink-0 text-xs font-bold text-[#f18b98]" aria-label={`Link to rule ${sectionIndex+1}.${index+1}`}>{({demon:"DL",challenge:"CL",records:"RS",staff:"SC",impossible:"ILL","impossible-records":"IR","future-demon":"FDL"} as Record<string,string>)[list]} {sectionIndex+1}.{index+1}</a>
                      <div>
                        <h3 className="text-sm font-bold text-white">{item.title}</h3>
                        <p className="mt-1 text-sm leading-6 text-[#d1d1d8]">{item.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
            <p className="pt-3 text-center text-xs text-[#868690]">ihPS · Draft rules — subject to List Team approval</p>
          </div>
        </div>
      </div>
    </main>
  );
}
