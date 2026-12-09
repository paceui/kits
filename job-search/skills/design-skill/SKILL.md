---
name: design-skill
description: Apply the Devkits visual system when designing or implementing a new tool or updating an existing project.
---

# Devkits Design System

Use these rules to keep Devkits projects visually consistent. Apply them to product screens, shared components, and responsive states.

## Color

- Primary: `#3B6FD9`.
- Tertiary: `#85CED1`.
- Define both as reusable CSS design tokens and map them into the selected styling system. Keep shadcn's primary tokens mapped to the primary color; expose tertiary as a custom `tertiary` token and component variant because shadcn does not include it by default.
- Define foreground colors for both tokens. Use white or another readable foreground on primary; use a dark foreground on tertiary. Check contrast for text, controls, and focus indicators.
- Use neutral surfaces and restrained color. Use the tertiary color as a supporting accent rather than replacing primary actions.
- Do not automatically recolor every small detail, hover, or active state with the primary color. Reserve primary for the main action and moments that need strong emphasis; neutral fills, borders, weight, and tertiary accents can communicate smaller states clearly.

## Shape and depth

- Use a 6px medium radius for cards, inputs, buttons, dialogs, menus, and other standard controls. A circle or pill may use a fully rounded shape where its meaning calls for it.
- Use a no-shadow design. Do not add `box-shadow` to cards, buttons, popovers, menus, dialogs, or hover states. Create hierarchy with spacing, typography, color, and subtle borders.
- Keep the interface simple and modern. Avoid decorative treatments that compete with the content.

## Typography

- Use DM Sans throughout the interface, including headings, controls, and body text.
- Prefer a locally bundled font package or local font files so the interface does not depend on a third-party font request.
- Establish a clear type scale and keep labels, body copy, and headings readable at narrow widths.
- Do not use letter-spacing or Tailwind `tracking-*` utilities on body text, labels, controls, or ordinary headings. Adjust tracking only on the main page title when it improves the design.

## Icons

- Use Hugeicons with the free icon package only. For React, use `@hugeicons/react` with `@hugeicons/core-free-icons`; do not import Pro packages or paid icon styles.
- Choose icons available in the free package and use the same rounded stroke style throughout a project.
- Use direct named imports from the free package and render them with `HugeiconsIcon`. Set the icon color to `currentColor`, size consistently (usually 16–24px), and keep stroke weight consistent.
- Give icon-only controls an accessible name. Hide decorative icons from assistive technology.
- When adding shadcn/ui components, replace their default Lucide icons with suitable Hugeicons free icons so the product uses one icon system.

## Responsive and accessible UI

- Use semantic HTML, keyboard-operable controls, visible focus states, and accessible labels.
- Preserve readable contrast and tap targets on small screens.
- Keep layouts usable on mobile, tablet, and desktop; do not rely on color alone to communicate state.
- Set `scrollbar-gutter: stable` on the document root in each project's global stylesheet so content width stays steady when a vertical scrollbar appears or disappears.

## API and credentials

- Never show API keys, API setup forms, connection modals, or raw external API endpoints/URLs in the browser UI.
- Developers configure API keys and integrations directly in code or local environment files (`.env` / `.env.local`); do not render browser inputs or controls to enter, view, or manage API credentials.
- Deliver a ready-to-use product interface. Do not fill the tool with tutorials, documentation, onboarding explanations, or other informational filler; show only the concise labels, guidance, and feedback needed to complete the user's task. Keep installation and setup instructions in the project README.
- **Never use em-dashes (`\u2014`)** anywhere in UI copy, page titles, labels, comments, code strings, or documentation. Use `-`, `,`, `:`, or parentheses instead.
