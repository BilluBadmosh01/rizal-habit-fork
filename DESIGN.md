# Rizal Habit — Design Brief

## Direction
Soft minimalism for daily habit tracking. Calm, non-judgmental, encouraging visual language. Gamification through subtle rank progression, not distracting animations or notifications.

## Tone
Approachable, serene, intentional. Completion feedback is gentle (smooth scale animation). Progress visibility (streak counters, rank badges) motivates without pressure.

## Color Palette
| Token | OKLCH | Usage |
|-------|-------|-------|
| Background | 0.97 0.08 220 | Page base; subtle blue tint |
| Card | 0.99 0.02 240 | Habit cards, modals; near-white |
| Primary | 0.52 0.22 240 | CTA buttons, active rank, checkmarks |
| Secondary | 0.68 0.18 260 | Secondary actions, progress highlights |
| Accent | 0.72 0.16 45 | Rizal badge, special rank unlock |
| Success | 0.6 0.18 150 | Habit completion, green accent |
| Muted | 0.92 0.04 0 | Disabled states, inactive zones |
| Foreground | 0.22 0 0 | Body text, dark content |

## Typography
| Use | Font | Notes |
|-----|------|-------|
| Display | Plus Jakarta Sans | Friendly, geometric, modern |
| Body | Nunito | Clean, readable, neutral |
| Mono | JetBrains Mono | Streak counts, numbers |

## Elevation & Depth
- Subtle card shadows: `0 2px 8px rgba(0,0,0,0.04)` (barely-there)
- Gradient background: light blue wave (135°), creates soft depth without decoration
- Bottom sheet appears above blur overlay; slides up with 0.35s easing

## Structural Zones
| Zone | Treatment | Rationale |
|------|-----------|-----------|
| Header | bg-card with border-b | Visual anchor; separates nav from content |
| Habit List | bg-background with card grid | Clean grid; cards have shadow-subtle |
| FAB | Fixed bottom-center; primary color | Always accessible; non-intrusive placement |
| Bottom Sheet | bg-card above blur; slides up | Modal workflow for add/edit; smooth appearance |
| Rank Section | bg-muted/10 with accent highlights | Distinct zone; Rizal badge (accent color) stands out |

## Spacing & Rhythm
- `8px` base unit; multiples: 8, 12, 16, 24, 32, 40, 48
- Card padding: 20px (generous, calm)
- Gap between cards: 16px
- Mobile-first breakpoints: `sm:` 640px, `md:` 768px, `lg:` 1024px

## Component Patterns
- **Habit Card**: Flex row; circular checkbox (50px), habit name, streak counter (right), quantity input if applicable. On complete, checkbox scales + turns primary color.
- **FAB**: Circular, primary color, 60px diameter, bottom-center fixed positioning
- **Bottom Sheet**: Full-width modal on mobile; slides from bottom; semi-transparent backdrop; form fields inside card
- **Rank Badge**: Pill-shaped; accent color bg for Rizal rank; rest: muted bg with foreground text

## Motion
- **Completion**: Circular checkbox scales (0.8→1) + opacity (0→1), 0.3s ease
- **Bottom Sheet**: Slides up from translateY(100%) to 0, 0.35s ease
- **Transitions**: All interactive elements use `cubic-bezier(0.4, 0, 0.2, 1)` for smoothness
- **No bounce, no playful animations**: Motion is functional, not decorative

## Constraints
- Light mode only (user preference: calm blue environment)
- Max card width: 600px (readability)
- Minimum touch target: 44px (accessibility)
- No auto-save delays visible to user; optimistic updates

## Signature Detail
**Rizal Badge**: When user reaches final rank, display gold accent (0.72 0.16 45) badge with subtle glow effect (shadow-card at 0.12 opacity). Not loud; understated luxury feel. Appears in rank display and profile zone.
