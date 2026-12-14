# InteractUp 

React Router frontend for InteractUp, a platform for building speaking confidence through practice, community matching, and daily progress.

## Project Documentation

### Concept

InteractUp helps people build speaking confidence, develop useful professional habits, and find supportive communities. The platform combines three connected experiences:

- **Speaker Booth** for timed speaking practice, prompts, delivery feedback, and progress tracking.
- **Circle Match** for discovering people with compatible interests, goals, and collaboration preferences.
- **Streak Arena** for maintaining motivation through daily progress and streak-based milestones.

### Design Decisions

- **Clear, editorial hierarchy:** Large type, compact monospace labels, warm neutral surfaces, and restrained accent colors keep learning actions easy to understand.
- **Progressive discovery:** The home page introduces the platform through a hero, stack-style horizontal feature cards, and focused feature sections.
- **Consistent interaction:** `InkButton` provides a shared animated action style across the application.
- **Accessible motion:** Components account for reduced-motion preferences and use semantic HTML, keyboard navigation, labels, and descriptive alternative text where needed.
- **Reusable sections:** Feature copy and visual patterns are componentized so the home page and dedicated routes remain consistent.

### Features

- Account authentication and verified-user experiences.
- Speaking practice sessions and saved session feedback.
- Circle matching preferences and profile data.
- Streak and daily progress experiences.
- Responsive layouts, animated navigation, scroll reveals, stack cards, and a custom cursor.

### Development Approach

The frontend is developed with reusable React components, route-level composition, TypeScript type checking, and focused production builds. Animation is separated from feature content where possible, allowing GSAP, Motion, and scroll behaviors to be reused without changing core page structure.

## Tools & AI Disclosure

### Technologies

- React 19 and React Router 8
- TypeScript
- Vite
- Tailwind CSS
- GSAP, Motion, Framer Motion, Lenis, and Lucide icons

### Development Tools

- npm for dependency and script management
- Visual Studio Code for development
- Git and GitHub for version control
- React Router build and TypeScript typecheck commands for validation

### AI Assistance Disclosure

AI-assisted development was used through GitHub Copilot in VS Code. Copilot assisted with implementation, component integration, code review, documentation, debugging, and validation. Final technical choices and project changes are controlled and verified within the project by the developer. AI-generated output was reviewed for correctness and adapted to the existing codebase.
