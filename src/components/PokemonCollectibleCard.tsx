/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { NotablePokemon } from "../types";
import { POKEMON_TYPE_MAP } from "../data/pokemonTypes";

interface CollectibleCardProps {
  pokemon: NotablePokemon;
}

export const PokemonCollectibleCard: React.FC<CollectibleCardProps> = ({ pokemon }) => {
  const mainType = pokemon.types[0] || "Normal";
  const secondType = pokemon.types[1];
  const type1Data = POKEMON_TYPE_MAP.get(mainType);
  const type2Data = secondType ? POKEMON_TYPE_MAP.get(secondType) : null;

  // Render square boxes to estimate BST relative to standard (e.g. 5 squares)
  const getBstBlocksCount = (bst: number): number => {
    if (bst >= 600) return 5;
    if (bst >= 530) return 4;
    if (bst >= 460) return 3;
    return 2;
  };

  const activeBlocks = getBstBlocksCount(pokemon.baseStatsTotal);

  return (
    <div className="flex flex-col border border-zinc-800 bg-zinc-900/30 p-5 rounded-lg transition-all duration-200 hover:border-zinc-700/80 hover:bg-zinc-900/60 group">
      {/* Header with Name and BST badge */}
      <div className="flex justify-between items-baseline border-b border-zinc-800 pb-2 mb-3">
        <p className="text-xl font-black tracking-tight italic uppercase text-zinc-100 group-hover:text-red-500 transition-colors">
          {pokemon.name}
        </p>
        <span className="text-xs font-mono bg-zinc-100 text-zinc-900 px-1.5 py-0.5 font-bold tracking-tight">
          {pokemon.baseStatsTotal} BST
        </span>
      </div>

      {/* Type pill indicators */}
      <div className="flex gap-1.5 mb-3 flex-wrap">
        {pokemon.types.map((type) => {
          const typeData = POKEMON_TYPE_MAP.get(type);
          return (
            <span 
              key={type} 
              className="text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded border"
              style={{ 
                color: typeData?.color || "#fff",
                borderColor: `${typeData?.color || "#fff"}50`,
                backgroundColor: `${typeData?.color || "#fff"}10`
              }}
            >
              {type}
            </span>
          );
        })}
      </div>

      {/* Tactical Role Monospace Tag */}
      <div className="mb-3 text-[11px] font-mono">
        <span className="text-zinc-500 font-bold block uppercase mb-0.5">ROLE:</span>
        <span className="text-zinc-300 font-medium tracking-tight">
          {pokemon.notableRole}
        </span>
      </div>

      {/* Abilities Tag Cloud */}
      <div className="mb-3">
        <span className="text-[10px] text-zinc-500 font-bold font-mono block uppercase mb-1">ABILITIES / PASSIVES:</span>
        <div className="flex flex-wrap gap-1">
          {pokemon.abilities.map((ability) => (
            <span 
              key={ability} 
              className="px-2 py-0.5 text-[10px] font-mono bg-zinc-900 text-zinc-400 border border-zinc-800 rounded font-medium"
            >
              {ability}
            </span>
          ))}
        </div>
      </div>

      {/* Smogon Viability analysis */}
      <div className="mb-4">
        <p className="text-xs text-zinc-400 leading-relaxed">
          <span className="text-zinc-100 font-bold uppercase font-mono mr-1">STRAT:</span>
          {pokemon.viability}
        </p>
      </div>

      {/* Dynamic graphic indicator blocks */}
      <div className="mt-auto pt-3 border-t border-zinc-800/60 flex items-center justify-between">
        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">POWER INDEX</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((index) => {
            const isFilled = index <= activeBlocks;
            const blockColor = type1Data?.color || "#ef4444";
            return (
              <span 
                key={index} 
                className="w-2.5 h-2.5 transition-all duration-300 transform rounded-[1px]"
                style={{ 
                  backgroundColor: isFilled ? blockColor : "#27272a",
                  boxShadow: isFilled ? `0 0 4px ${blockColor}40` : "none"
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
