# URL Shortener Design Guidelines

## Design Approach: Modern SaaS Application

**Selected Framework:** Modern SaaS design with focus on visual appeal and user delight
**Justification:** A URL shortener should be beautiful, engaging, and memorable while maintaining ease of use. Users should enjoy the experience of shortening URLs.

---

## Core Design Principles

1. **Visual Delight** - Beautiful gradients, smooth animations, and polished UI
2. **Effortless Experience** - Intuitive flow with instant feedback and micro-interactions
3. **Modern Aesthetics** - Contemporary design with depth, shadows, and visual hierarchy
4. **Professional Appeal** - Trust through sophisticated, polished design

---

## Color Palette

**Light Mode:**
- Primary: 262 83% 58% (Modern purple for primary actions)
- Primary Foreground: 0 0% 100% (White text on primary)
- Background: 0 0% 100% (Pure white)
- Foreground: 224 71% 4% (Almost black text)
- Card: 0 0% 100% (White cards)
- Muted: 220 14% 96% (Subtle backgrounds)
- Accent: 220 14% 96% (Accent color)
- Destructive: 0 84% 60% (Error red)
- Border: 220 13% 91% (Subtle borders)
- Input: 220 13% 91% (Input borders)

**Dark Mode:**
- Primary: 263 70% 50% (Vibrant purple)
- Primary Foreground: 210 20% 98% (Light text on primary)
- Background: 224 71% 4% (Rich dark)
- Foreground: 210 20% 98% (White text)
- Card: 224 71% 4% (Dark cards)
- Muted: 215 28% 17% (Muted dark)
- Accent: 215 28% 17% (Accent dark)
- Destructive: 0 63% 31% (Dark red)
- Border: 215 28% 17% (Dark borders)
- Input: 215 28% 17% (Dark input borders)

---

## Typography

**Font Stack:**
- Primary: 'Inter' via Google Fonts (400, 500, 600 weights)
- Monospace: 'JetBrains Mono' for URLs (400, 500 weights)

**Hierarchy:**
- Page Title: text-3xl font-semibold (36px)
- Section Headers: text-xl font-medium (20px)
- Body Text: text-base (16px)
- Labels: text-sm font-medium (14px)
- URLs: text-sm font-mono (14px, monospaced)
- Helper Text: text-xs (12px)

---

## Layout System

**Spacing Units:** Tailwind units of 1, 2, 4, 6, 8, 12, 16, 24
- Component padding: p-6 or p-8
- Section gaps: gap-4, gap-6, gap-8
- Input padding: px-4 py-3
- Button padding: px-6 py-3

**Container Strategy:**
- Max width: max-w-2xl (672px) centered for focused experience
- Mobile: px-4 py-8
- Desktop: px-6 py-16
- Single-column layout for clarity

---

## Component Library

### Primary Input Card
- Prominent card with surface variant background
- Large URL input with monospace font
- Clear placeholder: "Paste your long URL here..."
- Shorten button: Primary color, prominent, right-aligned within input group
- Input validation with inline error messages

### Shortened URL Display
- Success state card appearing after generation
- Shortened URL in large monospace text with primary color
- Copy button with icon (clipboard) next to URL
- Visual feedback: Brief success message "Copied!" with checkmark
- Original URL shown below in smaller, muted text

### Recent URLs List (Session History)
- Clean list cards with dividers
- Each entry shows: Short URL → Original URL
- Copy button for each entry
- Subtle hover states on cards
- Empty state when no history: Friendly message with icon

### Navigation (Minimal)
- Top bar with logo/title only
- Optional: Simple "How it works" or "About" link
- Footer with basic credits/info

---

## Icons

**Library:** Heroicons (outline style via CDN)
- Link icon for branding
- Clipboard for copy actions
- Check circle for success states
- Exclamation circle for errors
- Arrow right for redirect indication

---

## Interaction Patterns

**Copy Functionality:**
1. Default state: "Copy" button with clipboard icon
2. Click: Button briefly shows "Copied!" with check icon
3. Returns to default after 2 seconds
4. No complex animations - instant state change

**URL Validation:**
- Real-time validation on blur
- Red outline + error message for invalid URLs
- Automatically adds https:// if missing protocol

**Loading States:**
- Shorten button shows subtle spinner during processing
- Disabled state while generating

---

## Responsive Behavior

**Mobile (< 640px):**
- Full-width input and buttons
- Stack all elements vertically
- Comfortable tap targets (min 44px height)
- Bottom padding for safe area

**Desktop (≥ 640px):**
- Centered content with breathing room
- Larger input field for better URL visibility
- Hover states on interactive elements

---

## Accessibility

- High contrast ratios (WCAG AAA for body text)
- Focus indicators on all interactive elements (ring-2 ring-primary)
- Semantic HTML (main, section, form, button elements)
- ARIA labels for icon buttons
- Keyboard navigation support
- Screen reader announcements for copy success

---

## Visual Refinement

- Subtle shadows on cards: shadow-sm on light mode, none on dark
- Smooth transitions: transition-colors duration-200
- Rounded corners: rounded-lg for cards, rounded-md for inputs
- No distracting animations
- Clean, ample whitespace for breathing room