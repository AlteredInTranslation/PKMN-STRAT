/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Shield, 
  ShieldAlert, 
  Sparkles, 
  Plus, 
  Trash2, 
  RefreshCw, 
  Sliders, 
  X, 
  Search, 
  Info, 
  ChevronRight,
  PlusCircle,
  TrendingUp,
  Award,
  HelpCircle
} from "lucide-react";

import { NotablePokemon, Recommendation, SynergyResponse } from "./types";
import { POKEMON_TYPES, POKEMON_TYPE_MAP, getEffectivenessMultiplier } from "./data/pokemonTypes";
import { PokemonCollectibleCard } from "./components/PokemonCollectibleCard";

// Real-time Teammate representation
interface Teammate {
  name: string;
  type1: string;
  type2: string; // Use "None" for single-type
}

// Seed initial values for team and synergistic recommendations for flawless first render
const STARTER_TEAM: Teammate[] = [
  { name: "FIRE / FLYING FUSION", type1: "Fire", type2: "Flying" },
  { name: "STEEL / PSYCHIC FUSION", type1: "Steel", type2: "Psychic" },
  { name: "DRAGON / GROUND FUSION", type1: "Dragon", type2: "Ground" }
];

const PRESEED_RECOMMENDATIONS: Recommendation[] = [
  {
    recommendedTypes: ["Fairy", "Water"],
    reasoning: "Your current team core is highly susceptible to Ice, Ghost, and Dark offensive pressure. A Fairy/Water specialist provides a complete immunity to Dragon-type moves and offers an active defensive check to high-tier meta threats like Weavile, Chien-Pao, and Roaring Moon. It acts as an elite pivot that safeguards Metagross and Garchomp.",
    weaknessesCovered: ["Ice", "Dragon", "Dark", "Fighting", "Fire"],
    offensiveCoverage: ["Dragon", "Fighting", "Dark", "Fire", "Ground", "Rock"],
    notablePokemon: [
      {
        name: "AZUMARILL",
        types: ["Water", "Fairy"],
        baseStatsTotal: 420,
        viability: "Huge Power ability doubles its Attack stat instantly, transforming it from a passive tank into one of the most threatening physical wallbreakers. It dominates dark-type sweepers and counters major dragons.",
        abilities: ["Huge Power", "Sap Sipper"],
        notableRole: "Belly Drum Sweeper"
      },
      {
        name: "PRIMARINA",
        types: ["Water", "Fairy"],
        baseStatsTotal: 530,
        viability: "High Special Defense paired with excellent Special Attack. Its Liquid Voice ability scales sound moves, dealing immense damage while maintaining field pivot authority.",
        abilities: ["Liquid Voice", "Torrent"],
        notableRole: "Special Wallbreaker / Pivot"
      },
      {
        name: "TAPU FINI",
        types: ["Water", "Fairy"],
        baseStatsTotal: 570,
        viability: "Misty Surge automatically summons Misty Terrain, protecting the entire team from burns, poisons, and paralysis. Outstanding defensive bulk and support options.",
        abilities: ["Misty Surge", "Telepathy"],
        notableRole: "Premier Defensive Pivot"
      }
    ]
  },
  {
    recommendedTypes: ["Ghost", "Dark"],
    reasoning: "Adding a Ghost/Dark partner grants crucial strategic immunities to Fighting, Normal, and Psychic moves. It neutralizes high-speed psychic wallbreakers, forms a robust defensive backbone, and counters Ghost-type threats targeting Metagross.",
    weaknessesCovered: ["Ghost", "Psychic", "Fighting", "Normal"],
    offensiveCoverage: ["Ghost", "Psychic", "Ghost"],
    notablePokemon: [
      {
        name: "SABLEYE",
        types: ["Dark", "Ghost"],
        baseStatsTotal: 380,
        viability: "Prankster ability grants priority to status moves. It completely shuts down physical attackers with priority Will-O-Wisp, applies hazard control, and disrupts setups.",
        abilities: ["Prankster", "Keen Eye"],
        notableRole: "Prankster Utility Lead"
      },
      {
        name: "SPIRITOMB",
        types: ["Dark", "Ghost"],
        baseStatsTotal: 485,
        viability: "Possesses zero type weaknesses except Fairy. It forces stalemates with Pressure, trapping and slowly draining opponents while remaining entirely immune to major offensive setups.",
        abilities: ["Pressure", "Infiltrator"],
        notableRole: "Stall / Tank Specialist"
      },
      {
        name: "KINGAMBIT",
        types: ["Dark", "Steel"],
        baseStatsTotal: 550,
        viability: "Supreme Overlord boosts Attack based on fallen teammates. Outstanding late-game physical sweeper equipped with absolute priority Sucker Punch to wipe opposing teams.",
        abilities: ["Supreme Overlord", "Defiant"],
        notableRole: "Kowtow Late-Game Sweeper"
      }
    ]
  },
  {
    recommendedTypes: ["Water", "Ground"],
    reasoning: "Adds an incredible defensive backbone with only one sole weakness (Grass). This completely bridges your party's vulnerabilities to Electric, Fire, Rock, Steel, and Poison. It grants a crucial immunity to Electric-type moves, perfect for swapping in to absorb pivot moves like Volt Switch, and perfectly complements your Fire/Flying and Steel/Psychic team core.",
    weaknessesCovered: ["Electric", "Rock", "Fire", "Poison", "Steel"],
    offensiveCoverage: ["Fire", "Rock", "Steel", "Poison", "Electric", "Ground"],
    notablePokemon: [
      {
        name: "SWAMPERT",
        types: ["Water", "Ground"],
        baseStatsTotal: 535,
        viability: "Massive defense and attack bulk. Can set up Stealth Rock hazards and hit back with super-effective Earthquake. Highly recommended to fuse with Flying-types or Levitation skills to completely neutralize its sole Grass-type weakness, leaving it with ZERO weaknesses.",
        abilities: ["Torrent", "Damp"],
        notableRole: "Physical Bulky Sweeper"
      },
      {
        name: "GASTRODON",
        types: ["Water", "Ground"],
        baseStatsTotal: 475,
        viability: "Storm Drain ability grants an explicit immunity to Water-type moves and boosts Special Attack whenever targeted by them. Perfect for shutting down bulky water threats entirely.",
        abilities: ["Storm Drain", "Sticky Hold"],
        notableRole: "Defensive Special Wall"
      },
      {
        name: "QUAGSIRE",
        types: ["Water", "Ground"],
        baseStatsTotal: 430,
        viability: "Unaware ability completely ignores the opponent's stat increases (Swords Dance, Dragon Dance). A fantastic physical wall that halts set-up sweepers in their tracks.",
        abilities: ["Unaware", "Water Absorb"],
        notableRole: "Slowing & Halting Sweepers"
      }
    ]
  }
];

export default function App() {
  // Active Roster state (Max 6 teammates)
  const [team, setTeam] = useState<Teammate[]>(STARTER_TEAM);
  
  // Recommendations state
  const [recommendations, setRecommendations] = useState<Recommendation[]>(PRESEED_RECOMMENDATIONS);
  const [selectedRecIndex, setSelectedRecIndex] = useState<number>(0);
  
  // UI States
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  
  // Editor Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState<string>("");
  const [editType1, setEditType1] = useState<string>("Normal");
  const [editType2, setEditType2] = useState<string>("None");

  // Calculating team stats - dynamic calculation of weaknesses & resistances
  const [teamDefenses, setTeamDefenses] = useState<{
    weaknesses: { type: string; count: number; victims: string[] }[];
    resistances: { type: string; count: number; resistors: string[] }[];
    immunities: { type: string; count: number; immuneMembers: string[] }[];
  }>({ weaknesses: [], resistances: [], immunities: [] });

  useEffect(() => {
    calculateTeamDefensiveMatrix();
  }, [team]);

  // Recalculates team strengths & vulnerabilities
  const calculateTeamDefensiveMatrix = () => {
    if (team.length === 0) {
      setTeamDefenses({ weaknesses: [], resistances: [], immunities: [] });
      return;
    }

    const typeAnalysis = POKEMON_TYPES.map((attacking) => {
      let weakToAttacking: string[] = [];
      let resistToAttacking: string[] = [];
      let immuneToAttacking: string[] = [];

      team.forEach((member) => {
        const mult = getEffectivenessMultiplier(attacking.name, member.type1, member.type2);
        if (mult > 1.0) {
          weakToAttacking.push(member.name || `Member (${member.type1})`);
        } else if (mult === 0.0) {
          immuneToAttacking.push(member.name || `Member (${member.type1})`);
        } else if (mult < 1.0) {
          resistToAttacking.push(member.name || `Member (${member.type1})`);
        }
      });

      return {
        type: attacking.name,
        weakCount: weakToAttacking.length,
        weakVictims: weakToAttacking,
        resistCount: resistToAttacking.length,
        resistMembers: resistToAttacking,
        immuneCount: immuneToAttacking.length,
        immuneMembers: immuneToAttacking
      };
    });

    // We classify team vulnerabilities if weakCount > resistCount + immuneCount
    const teamWeaknesses = typeAnalysis
      .filter((analysis) => analysis.weakCount > 0)
      .map((w) => ({
        type: w.type,
        count: w.weakCount,
        victims: w.weakVictims
      }))
      .sort((a, b) => b.count - a.count);

    const teamResistances = typeAnalysis
      .filter((analysis) => analysis.resistCount > 0 && analysis.weakCount === 0)
      .map((r) => ({
        type: r.type,
        count: r.resistCount,
        resistors: r.resistMembers
      }))
      .sort((a, b) => b.count - a.count);

    const teamImmunities = typeAnalysis
      .filter((analysis) => analysis.immuneCount > 0)
      .map((i) => ({
        type: i.type,
        count: i.immuneCount,
        immuneMembers: i.immuneMembers
      }));

    setTeamDefenses({
      weaknesses: teamWeaknesses,
      resistances: teamResistances,
      immunities: teamImmunities
    });
  };

  // Trigger Gemini Analysis
  const runSynergyAnalysis = async () => {
    if (team.length === 0) {
      setAnalyzeError("Configure at least one Pokémon in your active roster first.");
      return;
    }

    setIsAnalyzing(true);
    setAnalyzeError(null);

    // Build the payload: extract all non-null types used by the team
    const selectedTypes: string[] = [];
    team.forEach((t) => {
      selectedTypes.push(t.type1);
      if (t.type2 !== "None") {
        selectedTypes.push(t.type2);
      }
    });

    // Eliminate duplicates from payload for cleaner prompt
    const uniqueSelectedTypes = Array.from(new Set(selectedTypes));

    try {
      const response = await fetch("/api/analyze-synergy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedTypes: uniqueSelectedTypes }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP error ${response.status}`);
      }

      const data: SynergyResponse = await response.json();
      if (data.recommendations && data.recommendations.length > 0) {
        setRecommendations(data.recommendations);
        setSelectedRecIndex(0);
      } else {
        throw new Error("No recommendations were structuralized. Try reloading.");
      }
    } catch (err: any) {
      console.error(err);
      setAnalyzeError(err.message || "Unable to reach tactical backend. Make sure GEMINI_API_KEY is supplied.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Setup editing slot
  const openEditor = (index: number) => {
    setEditingIndex(index);
    const teammate = team[index];
    setEditName(teammate.name);
    setEditType1(teammate.type1);
    setEditType2(teammate.type2);
    setIsModalOpen(true);
  };

  // Setup adding teammate
  const openNewTeammateSelector = () => {
    if (team.length >= 6) return;
    setEditingIndex(team.length); // will push to array
    setEditName("");
    setEditType1("Normal");
    setEditType2("None");
    setIsModalOpen(true);
  };

  const removeTeammate = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = team.filter((_, i) => i !== index);
    setTeam(updated);
  };

  const saveTeammate = () => {
    if (editingIndex === null) return;

    const nickname = editName.trim();
    const finalName = nickname ? nickname.toUpperCase() : `${editType1.toUpperCase()}${editType2 !== "None" ? " / " + editType2.toUpperCase() : ""} FUSION`;

    const newMember: Teammate = {
      name: finalName,
      type1: editType1,
      type2: editType2
    };

    if (editingIndex < team.length) {
      // Modify existing
      const updated = [...team];
      updated[editingIndex] = newMember;
      setTeam(updated);
    } else {
      // Append new
      setTeam([...team, newMember]);
    }

    setIsModalOpen(false);
    setEditingIndex(null);
  };

  // Dynamic balance meter computing how solid the team is
  const calculatePartyBalanceScore = () => {
    // Highly resilient teams cover more weaknesses and have good resists
    if (team.length === 0) return 0;
    const weakPenalties = teamDefenses.weaknesses.reduce((acc, curr) => acc + (curr.count * 12), 0);
    const resistBonuses = teamDefenses.resistances.reduce((acc, curr) => acc + (curr.count * 6), 0);
    const immunityBonuses = teamDefenses.immunities.reduce((acc, curr) => acc + (curr.count * 10), 0);
    const baseScore = 60 - weakPenalties + resistBonuses + immunityBonuses;
    return Math.min(100, Math.max(10, Math.round(baseScore)));
  };

  const partyBalance = calculatePartyBalanceScore();

  return (
    <div id="app-root" className="bg-zinc-950 text-zinc-50 min-h-screen flex flex-col font-sans overflow-x-hidden antialiased selection:bg-red-500 selection:text-white">
      {/* HEADER SECTION */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-end border-b border-zinc-900 gap-4">
        <div>
          <p className="text-zinc-500 font-mono text-[10px] md:text-xs uppercase tracking-widest mb-1.5 font-bold">
            Metagame Synergy Specialist v2.8
          </p>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-none shrink-0 flex items-center">
            PKMN STRAT<span className="text-red-500 text-3xl md:text-5xl ml-0.5">.</span>
          </h1>
        </div>
        <div className="text-left sm:text-right shrink-0 w-full sm:w-auto">
          <div className="flex items-center gap-2 mb-2 sm:justify-end">
            <span className={`w-3 h-3 rounded-full ${isAnalyzing ? 'bg-amber-500 animate-ping' : 'bg-green-500'}`}></span>
            <span className="w-3 h-3 bg-red-500 rounded-full"></span>
            <span className="w-3 h-3 bg-zinc-700 rounded-full"></span>
            <span className="w-3 h-3 bg-zinc-800 rounded-full"></span>
            <span className="w-3 h-3 bg-zinc-900 rounded-full"></span>
          </div>
          <div className="flex items-center gap-1.5 sm:justify-end">
            <span className="text-[10px] md:text-xs font-mono font-bold uppercase tracking-widest text-zinc-400">
              Party Balance Index: <span className={`${partyBalance >= 70 ? 'text-green-400' : partyBalance >= 40 ? 'text-amber-400' : 'text-red-500'}`}>{partyBalance}%</span>
            </span>
            <div className="relative group/tooltip flex items-center">
              <HelpCircle className="w-3.5 h-3.5 text-zinc-500 hover:text-zinc-300 cursor-help transition-colors" />
              <div className="absolute right-0 top-full mt-2 hidden group-hover/tooltip:block w-72 bg-zinc-900 border border-zinc-800 text-zinc-300 text-[11px] font-mono p-3 rounded shadow-xl z-50 normal-case tracking-normal text-left">
                <p className="font-bold text-zinc-200 mb-1 uppercase tracking-wider text-[10px]">What is this score?</p>
                The Party Balance Index evaluates your entire Fusion team's defensive coverage. It decreases when multiple team members share weaknesses, and increases when members provide resistances or immunities to cover those exposures. Aim for 70%+ for an optimized playthrough!
              </div>
            </div>
          </div>
          <div className="w-full sm:w-48 h-1 bg-zinc-800 mt-1 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${partyBalance >= 70 ? 'bg-green-500' : partyBalance >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
              style={{ width: `${partyBalance}%` }}
            />
          </div>
        </div>
      </header>

      {/* MAIN DIVISION CONTAINER */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* LEFT RAIL: ACTIVE ROSTER DESIGN */}
        <aside className="w-full md:w-1/4 lg:w-[320px] border-b md:border-b-0 md:border-r border-zinc-900 p-6 flex flex-col gap-6 shrink-0 bg-zinc-950">
          <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400">Active Roster {team.length}/6</h2>
            <button 
              onClick={() => setTeam([])}
              className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-500 hover:text-red-500 transition-colors"
            >
              Clear
            </button>
          </div>

          {/* TEAM MEMBERS GRID/LIST */}
          <div className="space-y-3">
            {team.map((member, idx) => {
              const type1Color = POKEMON_TYPE_MAP.get(member.type1)?.color || "#A8A77A";
              return (
                <div 
                  key={idx} 
                  onClick={() => openEditor(idx)}
                  className="group flex flex-col justify-between border border-zinc-800 hover:border-zinc-700 bg-zinc-900/10 hover:bg-zinc-900/30 pl-4 pr-3 py-3 rounded cursor-pointer transition-all duration-150 relative overflow-hidden gap-2"
                >
                  {/* Vertical left border based on primary type */}
                  <div 
                    className="absolute top-0 left-0 w-1.5 h-full opacity-80"
                    style={{ backgroundColor: type1Color }}
                  />

                  <div className="flex justify-between items-start">
                    <div className="flex flex-col">
                      <p className="text-[10px] font-mono text-zinc-500 uppercase font-black tracking-widest">SLOT {idx+1}</p>
                      <p className="text-base font-black tracking-tight text-zinc-200 group-hover:text-white">
                        {member.name}
                      </p>
                      <div className="flex gap-1.5 mt-1">
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 uppercase tracking-wide">
                          {member.type1}
                        </span>
                        {member.type2 !== "None" && (
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 uppercase tracking-wide">
                            {member.type2}
                          </span>
                        )}
                      </div>
                    </div>

                    <button 
                      onClick={(e) => removeTeammate(idx, e)}
                      className="p-1.5 text-zinc-650 hover:text-red-500 hover:bg-zinc-850 rounded transition-colors"
                      title="Remove member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {/* Individual Member Defense Breakdown */}
                  <div className="border-t border-zinc-900/40 pt-2 mt-1 space-y-2">
                    {(() => {
                      const memberWeaknesses: { type: string; mult: number }[] = [];
                      const memberResistances: { type: string; mult: number }[] = [];
                      const memberImmunities: string[] = [];

                      POKEMON_TYPES.forEach((attacking) => {
                        const mult = getEffectivenessMultiplier(attacking.name, member.type1, member.type2);
                        if (mult > 1.0) {
                          memberWeaknesses.push({ type: attacking.name, mult });
                        } else if (mult === 0.0) {
                          memberImmunities.push(attacking.name);
                        } else if (mult < 1.0) {
                          memberResistances.push({ type: attacking.name, mult });
                        }
                      });

                      return (
                        <div className="space-y-2">
                          {/* Weaknesses */}
                          <div>
                            <div className="text-[9px] font-mono uppercase font-bold text-zinc-500 mb-1 flex items-center gap-1">
                              <span className="text-red-500">●</span> Weaknesses:
                            </div>
                            {memberWeaknesses.length === 0 ? (
                              <span className="text-[9px] font-mono text-green-400 font-semibold uppercase block pl-1">No Weaknesses! Excellent defense</span>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {memberWeaknesses.map(({ type, mult }) => {
                                  const details = POKEMON_TYPE_MAP.get(type);
                                  return (
                                    <span 
                                      key={type} 
                                      title={`${mult}x Weakness to ${type}`}
                                      className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded flex items-center gap-1 ${
                                        mult >= 4.0 
                                          ? "bg-red-950 text-red-300 border border-red-800"
                                          : "bg-zinc-900 border border-zinc-800 text-zinc-300"
                                      }`}
                                    >
                                      <span className="w-1 h-1 rounded-full" style={{ backgroundColor: details?.color || "#A8A77A" }} />
                                      {type}
                                      {mult >= 4.0 && <span className="text-[8px] text-red-400 font-extrabold ml-0.5">4x</span>}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* Resistances */}
                          <div>
                            <div className="text-[9px] font-mono uppercase font-bold text-zinc-500 mb-1 flex items-center gap-1">
                              <span className="text-green-500">●</span> Resistances:
                            </div>
                            {memberResistances.length === 0 ? (
                              <span className="text-[9px] font-mono text-zinc-400 uppercase block pl-1">None</span>
                            ) : (
                              <div className="flex flex-wrap gap-1 max-h-[80px] overflow-y-auto custom-scrollbar">
                                {memberResistances.map(({ type, mult }) => {
                                  const details = POKEMON_TYPE_MAP.get(type);
                                  return (
                                    <span 
                                      key={type} 
                                      title={`${mult}x Resistance to ${type}`}
                                      className="text-[9px] font-mono font-bold bg-zinc-900 border border-zinc-800/60 text-zinc-300 px-1.5 py-0.2 rounded flex items-center gap-1"
                                    >
                                      <span className="w-1 h-1 rounded-full" style={{ backgroundColor: details?.color || "#A8A77A" }} />
                                      {type}
                                      {mult <= 0.25 && <span className="text-[8px] text-green-400 font-extrabold ml-0.5">¼x</span>}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* Immunities */}
                          {memberImmunities.length > 0 && (
                            <div>
                              <div className="text-[9px] font-mono uppercase font-bold text-zinc-500 mb-1 flex items-center gap-1">
                                <span className="text-purple-500">●</span> Immunities:
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {memberImmunities.map((type) => {
                                  const details = POKEMON_TYPE_MAP.get(type);
                                  return (
                                    <span 
                                      key={type} 
                                      title={`Immune to ${type}`}
                                      className="text-[9px] font-mono font-bold bg-purple-950/20 border border-purple-900/30 text-purple-300 px-1.5 py-0.2 rounded flex items-center gap-1"
                                    >
                                      <span className="w-1 h-1 rounded-full" style={{ backgroundColor: details?.color || "#A8A77A" }} />
                                      {type}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              );
            })}

            {/* Empty slots placeholders */}
            {team.length < 6 && (
              <button 
                onClick={openNewTeammateSelector}
                className="w-full text-center py-4 border border-dashed border-zinc-800 rounded text-zinc-500 font-mono font-bold hover:text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900/10 transition-all duration-150 text-xs uppercase"
              >
                + Add Team Slot
              </button>
            )}
          </div>
        </aside>

        {/* MIDDLE COLUMN: THE RECOMMENDATION CENTER */}
        <section className="flex-1 p-6 md:p-8 lg:p-10 flex flex-col justify-between overflow-y-auto border-b md:border-b-0 border-zinc-900 bg-zinc-950">
          
          <div>
            {/* Horizontal selection tabs for the recommendations */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-zinc-900 pb-4 mb-6">
              <div>
                <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-500">
                  Strategic Recommendation Index
                </h2>
                <p className="text-zinc-400 text-xs mt-0.5">Recommended type combos to supplement balance.</p>
              </div>

              <div className="flex gap-2">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedRecIndex(idx)}
                    className={`px-3 py-1 text-xs font-mono font-black uppercase tracking-wider border rounded transition-all duration-150 ${
                      selectedRecIndex === idx 
                        ? "bg-zinc-100 text-zinc-950 border-zinc-100" 
                        : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-white"
                    }`}
                  >
                    REC 0{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* ACTIVE RECOMMENDATION DATA */}
            {recommendations.length > selectedRecIndex ? (
              <div className="space-y-8 animate-fadeIn">
                
                {/* GIANT DISPLAY HEADINGS */}
                <div>
                  <h3 className="text-5xl sm:text-7xl lg:text-8xl font-black leading-none tracking-tighter uppercase break-words font-sans text-white select-text">
                    {recommendations[selectedRecIndex].recommendedTypes.map((type, idx, arr) => {
                      const typeData = POKEMON_TYPE_MAP.get(type);
                      return (
                        <span key={type}>
                          <span style={{ color: typeData?.color || "#fff" }}>{type}</span>
                          {idx < arr.length - 1 && <span className="text-zinc-600 block sm:inline mx-1 sm:mx-3">&</span>}
                        </span>
                      );
                    })}
                  </h3>
                </div>

                {/* Rationale explanation */}
                <div className="max-w-3xl">
                  <h4 className="text-sm font-mono font-bold uppercase tracking-widest text-zinc-500 mb-2">Tactical Synergy Rationale</h4>
                  <p className="text-zinc-300 leading-relaxed text-sm sm:text-base font-normal">
                    {recommendations[selectedRecIndex].reasoning}
                  </p>
                </div>

                {/* Attack Targets & Covered Risks Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  <div className="border border-zinc-900 bg-zinc-900/10 p-5 rounded-lg">
                    <p className="text-zinc-500 text-xs font-bold font-mono uppercase tracking-wider mb-2.5">
                      Offensive STAB Targets (deals 2x)
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {recommendations[selectedRecIndex].offensiveCoverage.length === 0 ? (
                        <span className="text-xs text-zinc-550 font-mono">Neutral output.</span>
                      ) : (
                        recommendations[selectedRecIndex].offensiveCoverage.map((target) => (
                          <span 
                            key={target} 
                            className="text-xs font-mono font-bold bg-zinc-900 text-zinc-100 border border-zinc-850 px-2.5 py-1 rounded"
                          >
                            {target}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="border border-zinc-900 bg-zinc-900/10 p-5 rounded-lg">
                    <p className="text-zinc-500 text-xs font-bold font-mono uppercase tracking-wider mb-2.5">
                      Threat Risks Mitigated
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {recommendations[selectedRecIndex].weaknessesCovered.map((covered) => (
                        <span 
                          key={covered} 
                          className="text-xs font-mono font-bold bg-zinc-900 text-green-400 border border-zinc-850 px-2.5 py-1 rounded"
                        >
                          {covered}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="py-20 text-center border border-dashed border-zinc-850 bg-zinc-950/20 p-8 rounded-lg">
                <Info className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <h4 className="font-bold text-zinc-300 font-mono uppercase tracking-widest text-lg mb-2">Synergy Core Undefined</h4>
                <p className="text-[13px] text-zinc-550 font-mono">Click run sweep below to compute synergies.</p>
              </div>
            )}
          </div>

          {/* LAUNCH TRIGGER ACTION BLOCK */}
          <div className="mt-8 pt-6 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-left w-full md:w-auto">
              {analyzeError && (
                <div className="text-red-500 text-xs font-mono font-semibold max-w-md bg-red-950/10 border border-red-900/20 px-3 py-2 rounded mb-1 bg-zinc-900/60 p-2.5">
                  <span className="font-bold block mb-0.5">Sweep Execution Error:</span>
                  {analyzeError}
                </div>
              )}
              <p className="text-[11px] font-mono text-zinc-500 tracking-tight leading-relaxed">
                We invoke Gemini’s AI model on the fly to solve algebraic type vulnerabilities based on exact competitive tier datasets (Smogon, Generation IX).
              </p>
            </div>

            <button 
              disabled={isAnalyzing}
              onClick={runSynergyAnalysis}
              className={`w-full md:w-auto border-2 font-black text-sm uppercase tracking-wider px-6 py-3 rounded transition-all duration-300 flex items-center justify-center gap-2 select-text shrink-0 cursor-pointer ${
                isAnalyzing 
                  ? "bg-zinc-900 border-zinc-800 text-zinc-650 cursor-not-allowed"
                  : "bg-red-650 hover:bg-red-500 text-white border-red-650 hover:border-red-500 hover:shadow-lg hover:shadow-red-950/30"
              }`}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-red-550" />
                  <span>Scanning Metagame...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>Run Metagame Sweep</span>
                </>
              )}
            </button>
          </div>

        </section>

        {/* RIGHT COLUMN: NOTABLE POKÉMON LIST */}
        <aside className="w-full md:w-1/3 p-6 md:p-8 bg-zinc-900/10 border-t md:border-t-0 md:border-l border-zinc-900 overflow-y-auto">
          <div className="flex items-center gap-2 mb-6 border-b border-zinc-900 pb-3 justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-zinc-500" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400">
                Viable Candidates
              </h2>
            </div>
            <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold tracking-widest">GEN 9 META</span>
          </div>

          <div className="space-y-6">
            {recommendations.length > selectedRecIndex ? (
              recommendations[selectedRecIndex].notablePokemon && 
              recommendations[selectedRecIndex].notablePokemon.length > 0 ? (
                recommendations[selectedRecIndex].notablePokemon.map((poke, pidx) => (
                  <PokemonCollectibleCard key={`${poke.name}-${pidx}`} pokemon={poke} />
                ))
              ) : (
                <p className="text-xs text-zinc-550 font-mono py-12 text-center">No matching Pokemon found.</p>
              )
            ) : (
              <p className="text-xs text-zinc-550 font-mono py-12 text-center">Select or generate synergy to inspect eligible candidates.</p>
            )}
          </div>
        </aside>

      </main>

      {/* FOOTER SECTION */}
      <footer className="bg-red-650 h-10 flex shrink-0 items-center px-4 md:px-8 text-white font-mono text-[9px] md:text-[10px] tracking-widest uppercase justify-between overflow-x-auto gap-4 leading-none">
        <div className="flex gap-4 md:gap-8 shrink-0">
          <span className="flex items-center gap-1.5 font-bold">
            <span className="inline-block w-2 h-2 rounded bg-green-400 border border-white/20 shadow-sm" />
            VULNERABILITIES: {teamDefenses.weaknesses.length}
          </span>
          <span className="hidden sm:inline font-bold">SYNERGY METRICS: {partyBalance >= 70 ? 'OPTIMIZED' : partyBalance >= 40 ? 'BALANCED' : 'RISKY CORE'}</span>
          <span className="hidden md:inline font-bold">ROSTER SIZE: {team.length}/6</span>
        </div>
        <div className="shrink-0 font-bold">
          COMPETITIVE BASE: GEN IX VGC / SMOGON CORE
        </div>
      </footer>

      {/* TEAM MEMBER CONFIGURATION DIALOG (MODAL) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-55 backdrop-blur-xs">
          <div className="bg-zinc-950 border border-zinc-800 w-full max-w-xl p-6 md:p-8 rounded-lg shadow-2xl relative select-text">
            
            {/* Modal dismiss */}
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white p-1 rounded hover:bg-zinc-900 transition-all duration-150"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Title */}
            <h2 className="text-xl font-mono font-bold uppercase tracking-tight text-white mb-6 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-red-500" />
              <span>Configure Fusion Slot</span>
            </h2>

            <div className="space-y-6">
              
              {/* Types selections */}
              <div className="grid grid-cols-2 gap-4">
                
                {/* Type 1 Choice */}
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-mono font-bold text-zinc-400 block mb-2">
                    Primary Type (Required)
                  </label>
                  <select 
                    value={editType1}
                    onChange={(e) => setEditType1(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 px-3 py-2 text-zinc-100 font-mono rounded text-sm focus:outline-hidden"
                  >
                    {POKEMON_TYPES.map((t) => (
                      <option key={t.name} value={t.name}>
                        {t.name.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Type 2 Choice */}
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-mono font-bold text-zinc-400 block mb-2">
                    Secondary Type
                  </label>
                  <select 
                    value={editType2}
                    onChange={(e) => setEditType2(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 px-3 py-2 text-zinc-100 font-mono rounded text-sm focus:outline-hidden"
                  >
                    <option value="None">NONE (SINGLE TYPE)</option>
                    {POKEMON_TYPES.map((t) => (
                      // Prevent choosing primary in secondary duplicate
                      t.name !== editType1 && (
                        <option key={t.name} value={t.name}>
                          {t.name.toUpperCase()}
                        </option>
                      )
                    ))}
                  </select>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-900">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveTeammate}
                  className="px-5 py-2.5 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 text-xs font-mono font-black uppercase tracking-wider rounded transition-colors"
                >
                  Save Teammate
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
