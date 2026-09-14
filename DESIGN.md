# Mirza User Dashboard Design System

## 1. Atmosphere & Identity

Mirza is a calm, trustworthy workspace with a bright blue action accent and
quiet grey surfaces. Authentication should feel like a short, confident
checkpoint: one clear field, one clear action, and security feedback that is
visible without becoming visually noisy.

## 2. Color

| Role | Token | Light | Dark | Usage |
|---|---|---|---|---|
| Page surface | `background.default` | `#F8FAFC` | `#0F172A` | Auth page background |
| Elevated surface | `background.paper` | `#FFFFFF` | `#1E293B` | Forms and challenge panel |
| Text primary | `text.primary` | `#1E293B` | `#FFFFFF` | Labels and body text |
| Text secondary | `text.secondary` | `#475569` | `#94A3B8` | Supporting copy |
| Border | `divider` | `rgba(100,116,139,0.2)` | `rgba(100,116,139,0.2)` | Inputs and surfaces |
| Brand accent | `primary.main` | `#3366FF` | `#84A9FF` | CTA, checkbox and focus |
| Success | `success.main` | `#059669` | `#6EE7B7` | Verified state |
| Error | `error.main` | `#DC2626` | `#FCA5A5` | Validation errors |

## 3. Typography

- Primary: `Estedad Variable`, with `Tahoma` as the Persian fallback.
- Body: 14px / 22px, weight 400.
- Form control: 15px / 24px at mobile and 16px / 24px from the small breakpoint.
- Button: 14px / 24px, weight 700.
- Numeric challenge text uses the primary typeface with normal numeric shaping;
  code entry may use letter spacing for legibility.

## 4. Spacing & Layout

- Base unit: 4px.
- Compact control gap: 8px.
- Standard field padding: 12px 16px.
- Auth card padding: 24px mobile, 32px from `sm`.
- Control radius: 8px.
- Auth form max width: 420px.
- The Altcha host is a full-width form control and must not introduce
  horizontal scrolling at 320px and above.

## 5. Components

### Auth form control

- Structure: label/input or verification control inside the auth form stack.
- Variants: default, focused, disabled, loading, verified, error, image challenge.
- Spacing: 8px inline gap, 12px vertical padding, 16px horizontal padding.
- States: 1px divider border by default; primary border and 2px focus ring on
  focus; success and error semantic borders for terminal states.
- Accessibility: native controls, keyboard-operable image verification, visible
  focus indicator, readable status text.
- Motion: 150ms ease-out for border and background changes; no layout animation.

### UssoAltcha

- Structure: full-width verification control with checkbox, state label, and an
  inline image-challenge panel when required.
- Variants: unverified, verifying, verified, error, image challenge.
- Spacing: 8px internal gap and 12px panel padding.
- States: mirrors Altcha state while using Mirza palette and typography.
- Accessibility: preserves Altcha's native checkbox, input, buttons and labels;
  supports RTL copy and an explicit focus ring.
- Motion: 150ms ease-out for state-color changes; reduced-motion users receive
  the same final state without decorative motion.

### Public footer

- Structure: full-width three-column grid with a brand/CTA block and two grouped
  navigation columns; the same anatomy is used on the landing and blog views.
- Responsive contract: one column below 768px, three columns at 768px and above;
  the footer never leaves a second half of the surface visually empty.
- States: links use the shared text color and visible hover/focus feedback; the
  primary footer CTA uses the outlined button treatment.
- Accessibility: semantic `footer`, grouped `nav` landmarks, logical RTL order,
  and keyboard-visible focus states.

## 6. Motion & Interaction

Interactive state transitions use 150ms ease-out. Only color, opacity and focus
ring changes are animated. `prefers-reduced-motion` removes non-essential
transitions.

## 7. Depth & Surface

Strategy: mixed. Auth cards use a subtle divider and no extra shadow; the inline
image-challenge panel uses the same paper surface with a stronger divider to
establish hierarchy without a floating popup.

## 8. Accessibility Constraints & Accepted Debt

- Persian copy remains RTL while captcha image/code input remains readable.
- Body and supporting text remain at least 14px.
- Focus must be visible against both paper and page surfaces.
- CAPTCHA provider branding is intentionally hidden by the existing product
  integration; the verification controls and accessible labels remain present.
