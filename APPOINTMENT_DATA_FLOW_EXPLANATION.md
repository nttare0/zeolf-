# Appointment Data Flow: Database to Admin UI

## Overview
This document explains how appointment data flows from the SQLite database to the React-based admin UI in the Zeolf platform.

## Architecture Components

### 1. Database Layer (SQLite)
- **Table**: `appointments`
- **Fields**: 
  - `id` (primary key)
  - `client_name`, `client_email`, `company`
  - `appointment_type`, `date`, `duration`
  - `status`, `notes`, `assigned_to`
  - `created_at`, `updated_at`

### 2. Server Layer (Node.js/Express)
- **Storage Module**: `server/storage/sqlite.ts`
- **API Routes**: `server/routes.ts`
- **Database Access**: Uses `better-sqlite3` for SQLite operations

### 3. Client Layer (React/TypeScript)
- **Admin Page**: `client/src/pages/admin.tsx`
- **Appointment Component**: `client/src/components/AppointmentManagement.tsx`
- **Data Fetching**: React Query for API calls

## Data Flow Process

### Step 1: Database Query
```typescript
// server/storage/sqlite.ts
async getAppointments(): Promise<Appointment[]> {
  const db = await dbPromise;
  const appointments = await db.all("SELECT * FROM appointments") as DbAppointment[];
  
  // Convert snake_case to camelCase for frontend
  return appointments.map(appointment => ({
    id: appointment.id,
    clientName: appointment.client_name,
    clientEmail: appointment.client_email,
    // ... other field mappings
  }));
}
```

### Step 2: API Endpoint
```typescript
// server/routes.ts
router.get("/api/appointments", async (req: Request, res: Response) => {
  try {
    const appointments = await storage.getAppointments();
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});
```

### Step 3: Frontend Data Fetching
```typescript
// client/src/components/AppointmentManagement.tsx
const { data: appointments = [], isLoading, error } = useQuery<Appointment[]>({
  queryKey: ["/api/appointments"],
  queryFn: async () => {
    const response = await apiRequest("GET", "/api/appointments");
    return response.json();
  },
  enabled: isAuthenticated,
  gcTime: 300000, // 5 minute cache
  staleTime: 30000, // 30 second freshness
});
```

### Step 4: UI Rendering
```typescript
// AppointmentManagement component renders appointment cards
{appointments.map((appointment: Appointment) => (
  <AppointmentCard key={appointment.id} appointment={appointment} />
))}
```

### Step 5: Individual Appointment Card
```typescript
// AppointmentCard component displays each appointment
function AppointmentCard({ appointment, source }: AppointmentCardProps) {
  // Renders appointment details with icons and status badges
  return (
    <Card className="overflow-hidden transition-all hover:shadow-md">
      {/* Header with client name and status badge */}
      {/* Content with email, company, date, duration */}
      {/* Footer with actions (confirm/cancel) */}
    </Card>
  );
}
```

## Authentication Flow

### 1. Admin Login
- User logs in via `/api/login` endpoint
- Session is established with admin role
- Authentication middleware validates admin access

### 2. Protected Routes
```typescript
// server/routes.ts
const isAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (req.user?.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Admin access required" });
  }
};

// Admin-only endpoints use this middleware
router.get("/api/admin/appointments", isAdmin, async (req, res) => {
  // Fetch appointments
});
```

### 3. Frontend Auth Check
```typescript
// client/src/pages/admin.tsx
const { isAuthenticated, isLoading } = useAuth();

// Redirect if not authenticated
useEffect(() => {
  if (!isLoading && !isAuthenticated) {
    window.location.href = "/login";
  }
}, [isAuthenticated, isLoading]);
```

## Data Transformation

### Database → Frontend Conversion
- **Database fields**: snake_case (`client_name`, `appointment_type`)
- **Frontend fields**: camelCase (`clientName`, `appointmentType`)
- **Storage layer** handles this conversion automatically

### Status Handling
- **Status values**: `scheduled`, `confirmed`, `completed`, `cancelled`
- **Visual indicators**: Color-coded badges with appropriate styling

## Performance Optimizations

### 1. Caching
- React Query provides client-side caching
- 5-minute cache time for appointments data
- 30-second stale time before refetching

### 2. Efficient Rendering
- Virtual scrolling through grid layout
- Tab-based filtering reduces DOM elements
- Lazy loading of appointment details

### 3. Database Optimization
- Simple `SELECT *` queries with proper indexing
- Connection pooling through `better-sqlite3`

## Error Handling

### Server Side
```typescript
try {
  const appointments = await storage.getAppointments();
  res.json(appointments);
} catch (error) {
  console.error("Error fetching appointments:", error);
  res.status(500).json({ message: "Failed to fetch appointments" });
}
```

### Client Side
```typescript
const { data: appointments = [], isLoading, error } = useQuery({
  // ... query configuration
});

// Error state handling in UI
{error && <div>Error loading appointments</div>}
{isLoading && <div>Loading appointments...</div>}
```

## Real-time Updates

### 1. Manual Refresh
- Mutation operations invalidate queries
- `queryClient.invalidateQueries({ queryKey: ["/api/appointments"] })`

### 2. Status Changes
- Confirm/cancel actions trigger immediate UI updates
- Optimistic updates for better user experience

## Security Considerations

### 1. Authentication
- Admin-only access to appointment data
- Session-based authentication
- Password hashing with bcrypt

### 2. Input Validation
- Zod schema validation for appointment data
- SQL injection prevention through parameterized queries
- XSS prevention through React's built-in escaping

## Summary

The data flow follows this pattern:
1. **Database** → SQLite appointments table
2. **Storage Layer** → `getAppointments()` method with field conversion
3. **API Layer** → `/api/appointments` endpoint
4. **Frontend** → React Query data fetching
5. **UI Layer** → AppointmentCard components rendering

This architecture provides a clean separation of concerns, efficient data handling, and a responsive user interface for managing appointments in the admin dashboard.
