/**
 * Builder Title Generator
 * Combines the user's stack/role input with HH Goa-flavored title fragments.
 */

const prefixes = [
  'Certified',
  'Senior',
  'Head of',
  'Principal',
  'Legendary',
  'Caffeinated',
  'Unstoppable',
  'Notorious',
  'Chief',
  'Distinguished',
  'Seasoned',
  'Founding',
  'Rogue',
]

const suffixes = [
  'Beach Wizard',
  'Vibe Engineer',
  'Sand & Stack Alchemist',
  'Sunset Debugger',
  'Chai-fueled Architect',
  'Coconut-powered Hacker',
  'Coastal Code Shaman',
  'Midnight Deployer',
  'Goa Chaos Agent',
  'Monsoon Maker',
  'Full-Stack Fisherman',
  'Beachside Ship-It Lord',
  'Goa-mode Optimizer',
  'Deep Work Drifter',
  'Retrograde-proof Coder',
]

const templates = [
  (role: string) => `Chaos Engineer of ${role}`,
  (role: string) => `Certified Vibe Coder (${role})`,
  (role: string) => `${role} Beach Wizard`,
  (role: string) => `${role} Whisperer, Goa Division`,
  (role: string) => `${role} Hermit, Beach Mode`,
  (_role: string, prefix: string, suffix: string) => `${prefix} ${suffix}`,
  (_role: string, prefix: string, suffix: string) => `${prefix} ${suffix}`,
  (_role: string, prefix: string, suffix: string) => `${prefix} ${suffix}`,
  (role: string) => `The ${role} Formerly Known as Developer`,
  (role: string) => `${role} on Main, Tourist by Night`,
  (role: string) => `International ${role} of Mystery`,
  (role: string) => `Goa-certified ${role} Overlord`,
]

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/** Generate a random builder title based on the user's stack/role */
export function generateBuilderTitle(stackRole: string): string {
  const role = stackRole.trim() || 'Software'
  const prefix = pickRandom(prefixes)
  const suffix = pickRandom(suffixes)
  const template = pickRandom(templates)
  return template(role, prefix, suffix)
}
