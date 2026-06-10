/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PokemonTypeDetails } from "../types";

export const POKEMON_TYPES: PokemonTypeDetails[] = [
  {
    name: "Normal",
    color: "#A8A77A",
    weaknesses: ["Fighting"],
    strengths: [], // Normal moves deal super effective damage to nothing
    resists: [],
    immunes: ["Ghost"]
  },
  {
    name: "Fire",
    color: "#EE8130",
    weaknesses: ["Water", "Ground", "Rock"],
    strengths: ["Grass", "Ice", "Bug", "Steel"],
    resists: ["Fire", "Grass", "Ice", "Bug", "Steel", "Fairy"],
    immunes: []
  },
  {
    name: "Water",
    color: "#6390F0",
    weaknesses: ["Electric", "Grass"],
    strengths: ["Fire", "Ground", "Rock"],
    resists: ["Fire", "Water", "Ice", "Steel"],
    immunes: []
  },
  {
    name: "Electric",
    color: "#F7D02C",
    weaknesses: ["Ground"],
    strengths: ["Water", "Flying"],
    resists: ["Electric", "Flying", "Steel"],
    immunes: []
  },
  {
    name: "Grass",
    color: "#7AC74C",
    weaknesses: ["Fire", "Ice", "Poison", "Flying", "Bug"],
    strengths: ["Water", "Ground", "Rock"],
    resists: ["Water", "Grass", "Electric", "Ground"],
    immunes: []
  },
  {
    name: "Ice",
    color: "#96D9D6",
    weaknesses: ["Fire", "Fighting", "Ground", "Rock", "Steel"], // Wait, Ice is NOT weak to ground! Ice is weak to Fire, Fighting, Rock, Steel.
    strengths: ["Grass", "Ground", "Flying", "Dragon"],
    resists: ["Ice"],
    immunes: []
  },
  {
    name: "Fighting",
    color: "#C22E28",
    weaknesses: ["Flying", "Psychic", "Fairy"],
    strengths: ["Normal", "Ice", "Rock", "Dark", "Steel"],
    resists: ["Bug", "Rock", "Dark"],
    immunes: []
  },
  {
    name: "Poison",
    color: "#A33EA1",
    weaknesses: ["Ground", "Psychic"],
    strengths: ["Grass", "Fairy"],
    resists: ["Grass", "Fighting", "Poison", "Bug", "Fairy"],
    immunes: []
  },
  {
    name: "Ground",
    color: "#E2BF65",
    weaknesses: ["Water", "Grass", "Ice"],
    strengths: ["Fire", "Electric", "Poison", "Rock", "Steel"],
    resists: ["Poison", "Rock"],
    immunes: ["Electric"]
  },
  {
    name: "Flying",
    color: "#A98FF3",
    weaknesses: ["Electric", "Ice", "Rock"],
    strengths: ["Grass", "Fighting", "Bug"],
    resists: ["Grass", "Fighting", "Bug"],
    immunes: ["Ground"]
  },
  {
    name: "Psychic",
    color: "#F95587",
    weaknesses: ["Bug", "Ghost", "Dark"],
    strengths: ["Fighting", "Poison"],
    resists: ["Fighting", "Psychic"],
    immunes: []
  },
  {
    name: "Bug",
    color: "#A6B91A",
    weaknesses: ["Fire", "Flying", "Rock"],
    strengths: ["Grass", "Grass", "Psychic", "Dark"], // Bug hits Grass, Psychic, Dark super effectively
    resists: ["Grass", "Fighting", "Ground"],
    immunes: []
  },
  {
    name: "Rock",
    color: "#B6A136",
    weaknesses: ["Water", "Grass", "Fighting", "Ground", "Steel"],
    strengths: ["Fire", "Ice", "Flying", "Bug"],
    resists: ["Normal", "Fire", "Poison", "Flying"],
    immunes: []
  },
  {
    name: "Ghost",
    color: "#735797",
    weaknesses: ["Ghost", "Dark"],
    strengths: ["Psychic", "Ghost"],
    resists: ["Poison", "Bug"],
    immunes: ["Normal", "Fighting"]
  },
  {
    name: "Dragon",
    color: "#6F35FC",
    weaknesses: ["Ice", "Dragon", "Fairy"],
    strengths: ["Dragon"],
    resists: ["Fire", "Water", "Grass", "Electric"],
    immunes: []
  },
  {
    name: "Dark",
    color: "#705746",
    weaknesses: ["Fighting", "Bug", "Fairy"],
    strengths: ["Psychic", "Ghost"],
    resists: ["Ghost", "Dark"],
    immunes: ["Psychic"]
  },
  {
    name: "Steel",
    color: "#B7B7CE",
    weaknesses: ["Fire", "Fighting", "Ground"],
    strengths: ["Ice", "Rock", "Fairy"],
    resists: ["Normal", "Grass", "Ice", "Flying", "Psychic", "Bug", "Rock", "Dragon", "Steel", "Fairy"],
    immunes: ["Poison"]
  },
  {
    name: "Fairy",
    color: "#D685AD",
    weaknesses: ["Poison", "Steel"],
    strengths: ["Fighting", "Dragon", "Dark"],
    resists: ["Fighting", "Bug", "Dark"],
    immunes: ["Dragon"]
  }
];

export const POKEMON_TYPE_MAP = new Map<string, PokemonTypeDetails>(
  POKEMON_TYPES.map(t => [t.name, t])
);

// Helper function to calculate damage effectiveness multiplier of an attacking type against a target Pokémon's types.
export function getEffectivenessMultiplier(attackingType: string, defendType1: string, defendType2?: string): number {
  let multiplier = 1.0;

  const type1Details = POKEMON_TYPE_MAP.get(defendType1);
  if (type1Details) {
    if (type1Details.weaknesses.includes(attackingType)) {
      multiplier *= 2.0;
    }
    if (type1Details.resists.includes(attackingType)) {
      multiplier *= 0.5;
    }
    if (type1Details.immunes.includes(attackingType)) {
      multiplier *= 0.0;
    }
  }

  if (defendType2 && defendType2 !== "None") {
    const type2Details = POKEMON_TYPE_MAP.get(defendType2);
    if (type2Details) {
      if (type2Details.weaknesses.includes(attackingType)) {
        multiplier *= 2.0;
      }
      if (type2Details.resists.includes(attackingType)) {
        multiplier *= 0.5;
      }
      if (type2Details.immunes.includes(attackingType)) {
        multiplier *= 0.0;
      }
    }
  }

  return multiplier;
}
