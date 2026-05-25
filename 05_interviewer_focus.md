# What Interviewers Focus On for This Question

## 1. Product Judgment
- Do you challenge whether a carousel is needed?
- Do you recognize low engagement after slide 1?

## 2. Performance Thinking
- Do you prevent wasteful eager loading?
- Do you prioritize LCP slide (`fetchpriority="high"`)?
- Do you use responsive images (`srcset/sizes`)?

## 3. Loading Strategy Tradeoffs
- Can you compare eager vs native lazy vs windowed?
- Can you justify a bounded-payload approach?

## 4. Accessibility Maturity
- Proper carousel semantics and labels
- Keyboard operation and focus behavior
- Sensible autoplay pause rules

## 5. Frontend Engineering Discipline
- Predictable state model
- Separation of concerns (navigation vs loading strategy)
- Smooth animations without layout thrash

## 6. Mobile & Real-World UX
- Awareness that touch scroll-snap can outperform heavy JS drag logic
- Degraded/fallback behavior when JS or motion is constrained

## 7. Communication
Strong answers are explicit about tradeoffs and measurable outcomes:
- “Windowed render keeps payload flat while preserving instant current-slide paint.”
- “Render three. Preload two. Lazy the rest.”
