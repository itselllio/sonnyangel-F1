export type Team = {
  id: TeamId
  name: string
  primary: string
  secondary: string
  accent: string
  visorTint: string
  logo: string
  car: string
  flipCar: boolean
  suit: string
}

const roster = [
  ['mclaren', 'McLaren', '#FF8000', '#22232B', '#FDF3E4', '#242435'],
  ['ferrari', 'Ferrari', '#E91935', '#801625', '#FFE06C', '#311B29'],
  ['mercedes', 'Mercedes-AMG Petronas', '#232831', '#22D9C3', '#C5CAD0', '#142B32'],
  ['red-bull', 'Oracle Red Bull Racing', '#223467', '#EC2946', '#FFCB38', '#172241'],
  ['racing-bulls', 'Visa Cash App Racing Bulls', '#F5F4F5', '#244DDF', '#F93C4A', '#192442'],
  ['aston-martin', 'Aston Martin', '#007C69', '#123D3B', '#D4EC46', '#122D2B'],
  ['alpine', 'Alpine', '#2454BC', '#F58DC5', '#FFF0F6', '#24203D'],
  ['haas', 'MoneyGram Haas', '#F0EEF0', '#202028', '#E82638', '#2D202D'],
  ['williams', 'Williams Racing', '#1648AA', '#14285D', '#52CEFF', '#1D2945'],
  ['audi', 'Audi', '#E2E4E5', '#2C2E35', '#F2334A', '#26242E'],
  ['cadillac', 'Cadillac', '#25232D', '#EEE5DA', '#D3AE76', '#292432'],
] as const

export type TeamId = (typeof roster)[number][0]

export const teams: Team[] = roster.map(([id, name, primary, secondary, accent, visorTint]) => ({
  id, name, primary, secondary, accent, visorTint,
  logo: `${import.meta.env.BASE_URL}images/logos/${id}.png`,
  car: `${import.meta.env.BASE_URL}images/cars/${id}.png`,
  flipCar: ['mclaren', 'mercedes', 'aston-martin', 'audi', 'alpine', 'williams', 'racing-bulls'].includes(id),
  suit: `${import.meta.env.BASE_URL}images/suits/${id}.png`,
}))

export const tones = ['#F8D5BF', '#F0BDA3', '#E6AA88', '#D99971', '#B77C50']
