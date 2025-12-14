# SLS Island - Design Guidelines

## Design Approach
**Reference-Based:** Drawing inspiration from social deception games (Among Us, Jackbox Party Pack, Skribbl.io) combined with tropical island aesthetics. Focus on playful, engaging visuals that support strategic gameplay while maintaining clarity during real-time interactions.

## Core Design Principles
- **Tropical Playfulness:** Island theme with vibrant, saturated colors and organic shapes
- **Information Clarity:** Game state always visible; critical information unmissable
- **Social Focus:** Chat and player interactions are primary interface elements
- **Suspenseful Atmosphere:** Visual cues build tension during voting and reveals

---

## Typography

**Primary Font:** Nunito (Google Fonts) - rounded, friendly, highly legible
- Headers/Game States: 700 weight, 2xl-4xl sizes
- Player Names: 600 weight, lg-xl sizes  
- Body/Chat: 400 weight, base-lg sizes
- Timers/Counters: 800 weight, xl-3xl sizes (bold emphasis)

**Secondary Font:** Inter (Google Fonts) - for data and UI labels
- Buttons/Labels: 500 weight, sm-base sizes

---

## Layout System

**Spacing Units:** Tailwind units of 2, 4, 6, and 8 (p-4, gap-6, m-8)
- Game board padding: p-6 to p-8
- Component spacing: gap-4
- Section margins: mb-6 to mb-8

**Responsive Strategy:**
- Desktop (lg+): Multi-panel layout (player list sidebar, main game area, chat sidebar)
- Tablet (md): Stacked panels with collapsible chat
- Mobile: Single-column flow with tabbed navigation between game/chat/players

---

## Component Library

### Lobby & Pre-Game
**Room Creation Card:**
- Centered modal-style card with room code display (large, monospace font)
- Animal selection grid (3x2 on desktop, 2x3 on mobile)
- Player list showing joined players with their animal avatars
- Start button (disabled until 5+ players) with player count indicator

**Animal Avatar System:**
- Circular avatar containers (w-16 h-16 desktop, w-12 h-12 mobile)
- Emoji-based animals: 🦊🐺🦉🐯🦅
- Glowing ring around selected/active player
- Grayscale filter for eliminated players

### Game Interface
**Main Game Board (2-column desktop, stacked mobile):**

Left Panel - Player Zone (w-1/4):
- Vertical player cards showing: avatar, name, status indicator
- Your card highlighted with subtle border treatment
- Eliminated players moved to bottom, semi-transparent

Center Panel - Action Area (w-2/4):
- **Phase Header:** Large centered text showing current phase (Mission, Challenge, Discussion, Voting)
- **Timer Display:** Countdown circle with remaining time
- **Challenge Zone:** Card-based presentation for AI challenges (white background, shadow-lg, rounded-2xl)
- **Voting Interface:** Grid of player buttons for secret voting
- **Results Screen:** Animated reveal of votes and outcomes

Right Panel - Chat & Info (w-1/4):
- Real-time chat feed with player avatars
- Message bubbles alternate left/right based on sender
- AI hints displayed as special golden message cards
- Sticky input at bottom

### Specific Game Components

**Mission Display (for Money Holder only):**
- Private modal overlay with blur backdrop
- Scrolled paper texture aesthetic
- Mission text in centered, larger font
- Success criteria checklist
- Dismissible with understanding confirmation

**Challenge Cards:**
- Full-width card with icon header
- Question/puzzle prominently displayed
- Answer input or multiple choice buttons
- Submit button with loading state

**Voting Screen:**
- Grid of player portrait buttons (3 columns desktop, 2 mobile)
- Each button shows: animal avatar, player name
- Selected player gets border highlight
- Confirm vote button (red, prominent)
- Vote lock countdown timer

**Results Animation:**
- Sequential vote reveal (one per second)
- Vote counter increments with animation
- Eliminated player card slides out
- Money transfer animation (golden coin icon flowing to new holder)

### Navigation & Persistent UI
**Top Bar:**
- Game logo/title left
- Current round counter center (e.g., "Round 3/7")
- Leave game button right (small, text-only)

**Bottom Action Bar (mobile):**
- Phase indicator
- Primary action button (changes per phase)
- Menu toggle for player list

---

## Animations

**Minimal, Purposeful Motion:**
- Phase transitions: 0.3s fade
- Vote reveals: 0.5s stagger per player
- Player elimination: 1s slide-out
- Money transfer: 2s particle effect
- Chat messages: subtle slide-in from right
- Challenge timer: pulsing at <10 seconds

**No Background Animations:** Keep interface stable for reading and strategy

---

## Icons

**Heroicons (via CDN)** - outline style for UI controls, solid for status indicators
- Trophy for winners
- Clock for timers  
- Chat bubble for messages
- Question mark for challenges
- Check/X for voting results

---

## Images

**No Hero Image Required**

**Background Treatment:**
- Subtle tropical pattern overlay (palm leaves, waves) at 5% opacity behind game boards
- Solid color backgrounds for cards and panels (no photo backgrounds)

**Decorative Elements:**
- Small island/palm tree illustration in lobby waiting screen
- Coin icon for money transfer animations
- Sparkle/particle effects for challenge winners

---

## Accessibility

- All interactive elements min 44x44px tap targets
- High contrast text (WCAG AA minimum)
- Focus indicators on all buttons and inputs
- Screen reader labels for all icons and game states
- Keyboard navigation for all voting/challenge interactions
- Color-blind friendly status indicators (use icons + color)