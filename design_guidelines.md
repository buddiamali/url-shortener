# URL Shortener Design Guidelines

## Design Approach: Utility-First System

**Selected Framework:** Material Design 3 principles adapted for utility applications
**Justification:** URL shortening is a function-first tool requiring clarity, speed, and reliability over visual flourish. Users need to quickly paste, shorten, and copy without friction.

---

## Core Design Principles

1. **Instant Clarity** - User knows exactly what to do within 1 second
2. **Zero Cognitive Load** - Single, obvious action flow
3. **Visual Feedback** - Every action receives immediate confirmation
4. **Trust Signals** - Clean, professional aesthetic builds confidence

---

## Color Palette

**Light Mode:**
- Primary: 220 90% 56% (Trustworthy blue for primary actions)
- Surface: 0 0% 100% (Pure white background)
- Surface Variant: 220 20% 97% (Subtle card backgrounds)
- Outline: 220 15% 86% (Input borders, dividers)
- On Surface: 220 10% 20% (Primary text)
- On Surface Variant: 220 8% 46% (Secondary text)
- Success: 142 76% 36% (Copy confirmation)
- Error: 0 72% 51% (Validation errors)

**Dark Mode:**
- Primary: 220 90% 64% (Slightly brighter for contrast)
- Surface: 220 15% 11% (Rich dark background)
- Surface Variant: 220 12% 16% (Card backgrounds)
- Outline: 220 10% 26% (Borders)
- On Surface: 220 10% 95% (Primary text)
- On Surface Variant: 220 8% 70% (Secondary text)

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