# Technical Decisions

## Architecture Decisions

### 1. State Management: React Context API

**Decision**: Use React Context API instead of Redux, MobX, or Zustand

**Rationale**:
- Application size is small-to-medium
- State structure is relatively flat
- No complex state transformations needed
- Reduces bundle size and dependencies
- Easier onboarding for developers familiar with React
- Built-in to React, no additional library needed

**Trade-offs**:
- Less optimized re-renders compared to Redux
- No built-in DevTools (unlike Redux)
- Could face performance issues with very large datasets

**When to Reconsider**:
- App grows beyond 50+ components
- Need time-travel debugging
- Complex async workflows with sagas/thunks
- Multiple teams working on different features

---

### 2. Mock API: json-server

**Decision**: Use json-server for mock backend

**Rationale**:
- Zero configuration needed
- RESTful API out of the box
- Data persists in db.json file
- Simulates real API behavior
- Easy to replace with real backend
- Supports CRUD operations natively

**Alternatives Considered**:
- **MSW (Mock Service Worker)**: More complex setup, better for testing
- **Mirage JS**: Heavier, more features than needed
- **In-memory state**: No persistence, harder to debug

**Migration Path**:
- Replace API_BASE_URL in `services/api.ts`
- Add authentication headers
- Handle pagination/filtering server-side
- No changes needed to components

---

### 3. Routing: React Router v6

**Decision**: Use React Router v6 with nested routes

**Rationale**:
- Industry standard for React routing
- Nested routes perfect for dashboard layout
- Outlet pattern simplifies layout composition
- Type-safe with TypeScript
- Declarative route configuration

**Key Features Used**:
- `<Outlet />` for nested routes
- `<Navigate />` for redirects
- `useNavigate()` for programmatic navigation
- Relative routes for cleaner code

---

### 4. Map Library: Leaflet + react-leaflet

**Decision**: Use Leaflet instead of Google Maps or Mapbox

**Rationale**:
- Open-source and free
- No API keys required
- Lightweight (~38kb)
- React wrapper available (react-leaflet)
- OpenStreetMap tiles are free
- Easy to customize markers and popups

**Alternatives Considered**:
- **Google Maps**: Requires API key, billing, more restrictive
- **Mapbox**: Requires API key, pricing tiers
- **Deck.gl**: Overkill for this use case

---

### 5. Styling: Inline CSS + Global Stylesheet

**Decision**: Use inline styles for component-specific styles, global CSS for reusable utilities

**Rationale**:
- **Speed**: Faster development without CSS-in-JS library setup
- **Simplicity**: No build configuration needed
- **Type Safety**: Object styles get TypeScript autocomplete
- **Co-location**: Styles near component logic

**Trade-offs**:
- **No CSS preprocessing**: Can't use SCSS/LESS features
- **Larger component files**: Styles embedded in JSX
- **Limited reusability**: Some duplication of styles

**Alternatives Considered**:
- **Styled Components**: Adds dependency, runtime overhead
- **Tailwind CSS**: Requires setup, learning curve
- **CSS Modules**: Requires webpack config changes
- **Material-UI/Chakra**: Too opinionated, larger bundle

**When to Reconsider**:
- Design system required
- Need theming support
- Large design team collaboration
- Complex animations needed

---

### 6. Date Handling: date-fns

**Decision**: Use date-fns over Moment.js or Day.js

**Rationale**:
- **Tree-shakeable**: Only import functions you use
- **Immutable**: Doesn't mutate dates
- **Functional**: Pure functions, easy to test
- **TypeScript support**: First-class types
- **Smaller bundle**: ~4kb vs 67kb (Moment)

**Usage**:
- Format dates for display
- Calculate shift durations
- Parse ISO date strings
- Check if date is today

---

### 7. Notifications: react-toastify

**Decision**: Use react-toastify for user feedback

**Rationale**:
- Simple API: `toast.success('Message')`
- Customizable: Position, duration, styling
- Accessible: ARIA labels included
- Popular: Well-maintained library
- Small bundle: ~6kb gzipped

**Usage**:
- Success messages after CRUD operations
- Error messages when operations fail
- Auto-dismiss after 3 seconds
- Queue multiple toasts

---

### 8. HTTP Client: Axios

**Decision**: Use Axios instead of fetch API

**Rationale**:
- **Automatic JSON transformation**: Don't need `res.json()`
- **Request/response interceptors**: Good for auth tokens
- **Better error handling**: Cleaner error objects
- **Request cancellation**: Built-in abort support
- **TypeScript support**: Generic type parameters

**Example**:
```typescript
// Axios
const response = await api.get<Hub[]>('/hubs');
const hubs = response.data;

// vs fetch
const response = await fetch('/hubs');
const hubs = await response.json();
```

---

### 9. Form Handling: Controlled Components (No Library)

**Decision**: Use React controlled components instead of Formik/React Hook Form

**Rationale**:
- **Simple forms**: No complex validation rules
- **Full control**: Custom validation logic
- **No dependencies**: Reduces bundle size
- **Type safety**: TypeScript interfaces for form data

**Trade-offs**:
- More boilerplate code
- Manual validation logic
- No built-in error handling

**When to Reconsider**:
- Forms with 15+ fields
- Complex validation rules (async, cross-field)
- Need field-level re-render optimization
- Want schema validation (Yup/Zod)

---

### 10. TypeScript Configuration

**Decision**: Use strict TypeScript with explicit types

**Rationale**:
- **Catch errors early**: Type checking at compile time
- **Better IDE support**: Autocomplete, refactoring
- **Self-documenting**: Types as documentation
- **Safer refactoring**: Compiler catches breaking changes

**Configuration**:
```json
{
  "strict": true,
  "noImplicitAny": true,
  "strictNullChecks": true
}
```

---

## Code Organization Decisions

### File Structure

```
src/
├── components/          # Reusable components (future)
│   ├── admin/
│   ├── driver/
│   ├── common/
│   └── maps/
├── context/            # Global state management
├── hooks/              # Custom hooks (future)
├── pages/              # Route components
│   ├── admin/
│   └── driver/
├── services/           # API layer
├── types/              # TypeScript definitions
└── utils/              # Helper functions
```

**Rationale**:
- **Feature-based**: Pages organized by user role
- **Separation of concerns**: Clear boundaries between layers
- **Scalability**: Easy to add new features
- **Discoverability**: Intuitive file locations

---

### Naming Conventions

**Components**: PascalCase
- `AdminDashboard.tsx`
- `FleetMap.tsx`

**Utilities**: camelCase
- `formatDate`
- `calculateDistance`

**Types**: PascalCase
- `Hub`
- `Driver`
- `OrderStatus`

**Constants**: UPPER_SNAKE_CASE
- `API_BASE_URL`

---

## Data Flow Decisions

### Unidirectional Data Flow

```
Component → useApp → Context → API → Update State → Re-render
```

**Rationale**:
- Predictable state updates
- Easy to debug (follow the flow)
- Prevents circular dependencies
- Testable (mock at API layer)

---

### Client-Side Data Joining

**Decision**: Join related data in components, not API

**Example**:
```typescript
const allocation = allocations[0];
const vehicle = vehicles.find(v => v.id === allocation.vehicleId);
const driver = drivers.find(d => d.id === allocation.driverId);
```

**Rationale**:
- json-server doesn't support joins
- Simple queries, fast in-memory joins
- Flexible filtering in components

**Trade-offs**:
- Not scalable for large datasets
- Multiple API calls instead of one
- Client memory usage

**Production Alternative**:
- Backend returns joined data
- GraphQL for flexible queries
- Add caching layer (React Query)

---

## Testing Decisions

### Test Strategy: Pyramid Approach

**Many**: Unit tests (helpers, utilities)
- Fast, isolated, easy to write
- `helpers.test.ts` with 10+ tests

**Some**: Integration tests (API layer)
- Test API service methods
- `api.test.ts` with mock axios

**Few**: E2E tests (critical workflows)
- Could add Cypress/Playwright
- Test: Login → Create Order → Assign Driver → Complete Delivery

**Current Implementation**:
- Focus on unit tests for business logic
- API layer has basic structure tests
- Components not fully tested (time constraint)

---

## Security Decisions

### Authentication

**Current**: Simple role selection (no real auth)

**Production Requirements**:
1. **JWT tokens**: Store in httpOnly cookies
2. **Protected routes**: Check auth before rendering
3. **API authentication**: Bearer token in headers
4. **Refresh tokens**: Handle token expiry
5. **Role-based access**: Admin vs Driver permissions

### Input Validation

**Client-side**: Form validation (email, phone, required fields)
**Server-side**: Must validate on backend (not implemented)

**XSS Prevention**: React escapes by default

**CSRF Protection**: Would need CSRF tokens for production

---

## Performance Decisions

### Bundle Size Optimization

**Strategies**:
- Tree-shakeable libraries (date-fns)
- No CSS framework (Tailwind/Bootstrap)
- No UI component library
- Axios instead of fetch polyfills

**Current Bundle** (estimated):
- React + ReactDOM: ~130kb
- React Router: ~15kb
- Leaflet + react-leaflet: ~50kb
- Axios: ~15kb
- date-fns: ~5kb (only used functions)
- react-toastify: ~6kb
- **Total**: ~221kb (before gzip)

### Code Splitting

**Not Implemented**: All routes loaded upfront

**Could Add**:
```typescript
const FleetMap = React.lazy(() => import('./pages/admin/FleetMap'));
```

**Trade-off**: Initial load vs route navigation speed

---

## Accessibility Decisions

### Current Implementation

**Good**:
- Semantic HTML (`<button>`, `<form>`, `<table>`)
- Form labels associated with inputs
- Keyboard navigation (native)
- Focus styles on inputs

**Could Improve**:
- ARIA labels on custom components
- Screen reader announcements
- Skip links
- Keyboard shortcuts
- Focus management in modals

---

## Browser Support

**Target**: Modern browsers (Chrome, Firefox, Safari, Edge)

**ES6+ Features Used**:
- Arrow functions
- Template literals
- Async/await
- Destructuring
- Spread operator

**Polyfills**: Not included (assumes modern browser)

**Would Need** for IE11:
- Babel polyfills
- Fetch polyfill
- Promise polyfill

---

## Future Improvements

### Short Term
1. Extract reusable components (Modal, Table, Badge)
2. Add loading skeletons
3. Implement debounced search
4. Add pagination for large lists
5. Improve mobile responsiveness

### Medium Term
1. Add comprehensive test coverage
2. Implement proper authentication
3. Add dark mode support
4. Optimize re-renders with React.memo
5. Add error boundaries

### Long Term
1. Migrate to Redux or React Query
2. Add GraphQL layer
3. Implement real-time updates (WebSockets)
4. Add offline support (Service Workers)
5. Progressive Web App (PWA)

---

## Lessons Learned

### What Worked Well
- Context API for small-scale state
- json-server for rapid prototyping
- TypeScript caught many bugs
- Inline styles for fast development
- Component-based architecture

### What Could Be Better
- More reusable components
- Better error handling
- More comprehensive tests
- Accessibility improvements
- Performance optimizations

### What Would We Do Differently
- Start with UI component library (save time)
- Use React Query for server state
- Implement tests from the start
- Add Storybook for component development
- Use CSS-in-JS for better theming
