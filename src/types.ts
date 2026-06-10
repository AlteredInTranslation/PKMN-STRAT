/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface NotablePokemon {
  name: string;
  types: string[];
  baseStatsTotal: number;
  viability: string;
  abilities: string[];
  notableRole: string;
}

export interface Recommendation {
  recommendedTypes: string[];
  reasoning: string;
  weaknessesCovered: string[];
  offensiveCoverage: string[];
  notablePokemon: NotablePokemon[];
}

export interface SynergyResponse {
  recommendations: Recommendation[];
}

export interface PokemonTypeDetails {
  name: string;
  color: string;
  weaknesses: string[];
  strengths: string[];
  resists: string[];
  immunes: string[];
}
