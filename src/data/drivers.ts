import type { TeamId } from './teams'

const roster = [
  ['mclaren', 'norris', 'Lando Norris', 1], ['mclaren', 'piastri', 'Oscar Piastri', 81],
  ['red-bull', 'verstappen', 'Max Verstappen', 3], ['red-bull', 'hadjar', 'Isack Hadjar', 6],
  ['mercedes', 'antonelli', 'Kimi Antonelli', 12], ['mercedes', 'russell', 'George Russell', 63],
  ['ferrari', 'leclerc', 'Charles Leclerc', 16], ['ferrari', 'hamilton', 'Lewis Hamilton', 44],
  ['aston-martin', 'alonso', 'Fernando Alonso', 14], ['aston-martin', 'stroll', 'Lance Stroll', 18],
  ['williams', 'albon', 'Alex Albon', 23], ['williams', 'sainz', 'Carlos Sainz', 55],
  ['alpine', 'gasly', 'Pierre Gasly', 10], ['alpine', 'colapinto', 'Franco Colapinto', 43],
  ['audi', 'bortoleto', 'Gabriel Bortoleto', 5], ['audi', 'hulkenberg', 'Nico Hulkenberg', 27],
  ['racing-bulls', 'lawson', 'Liam Lawson', 30], ['racing-bulls', 'lindblad', 'Arvid Lindblad', 41],
  ['haas', 'ocon', 'Esteban Ocon', 31], ['haas', 'bearman', 'Oliver Bearman', 87],
  ['cadillac', 'perez', 'Sergio Perez', 11], ['cadillac', 'bottas', 'Valtteri Bottas', 77],
] as const satisfies readonly (readonly [TeamId, string, string, number])[]

export const drivers = roster.map(([teamId, id, name, number]) => ({
  teamId, id, name, number,
  finalImage: `${import.meta.env.BASE_URL}images/final/${id}.png`,
  faceMask: `${import.meta.env.BASE_URL}images/final/${id}-skin.png`,
  thumbnail: `${import.meta.env.BASE_URL}images/helmets/thumb-${id}.png`,
}))

export type Driver = (typeof drivers)[number]
