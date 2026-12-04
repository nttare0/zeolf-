# ZEOLF R&D Platform

A modern full-stack web application showcasing advanced R&D solutions and services for ZEOLF, featuring specialized expertise in nanotechnology, healthcare solutions, energy systems, manufacturing, aerospace, and agriculture.

## 🚀 Features

- **Professional Corporate Website** - Modern design with gradient themes and responsive layout
- **Industry Expertise Showcase** - Detailed presentations of R&D capabilities across 6 major industries
- **Administrator Center** - Complete management system for social media, appointments, and resources
- **Authentication System** - Secure login with session management
- **Real-time Data Management** - Dynamic content management with PostgreSQL integration
- **Mobile-First Design** - Optimized for all screen sizes and devices

## 🛠️ Technology Stack

### Frontend

- **React 18** with TypeScript
- **Vite** for build tooling and development
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **Wouter** for routing
- **TanStack Query** for state management

### Backend
- **Node.js** with Express.js
- **TypeScript** with ES modules
- **Drizzle ORM** with PostgreSQL
- **Session-based authentication**
- **RESTful API design**

### Database
- **PostgreSQL** (Neon serverless)
- **Drizzle migrations**
- **Type-safe schema definitions**

## 🏗️ Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route components
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utility functions
├── server/                 # Express backend
│   ├── index.ts           # Server entry point
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Database operations
│   └── db.ts              # Database connection
├── shared/                 # Shared types and schemas
│   └── schema.ts          # Database schema definitions
└── attached_assets/        # Static assets and images
```

## ⚡ Quick Start

```bash
npm install
npm run dev:all   # API on http://localhost:3000, site on http://localhost:5000
```

Deployed on Vercel — see [VERCEL.md](./VERCEL.md) for project settings, environment
variables and the serverless SQLite caveats.

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd zeolf-platform
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Create .env file with:
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_session_secret
REPL_ID=your_repl_id
REPLIT_DOMAINS=your_domain
```

4. Set up the database:
```bash
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## 📱 Key Pages

- **Home** - Landing page with hero section and overview
- **Services** - Detailed R&D service offerings with video background
- **Industries** - Industry-specific expertise and solutions
- **Innovation** - Innovation capabilities and research focus
- **Resources** - Knowledge base and research materials
- **Contact** - Rwanda office location and contact information
- **Admin Center** - Complete management dashboard (authenticated)

## 🌍 Industries Served

1. **Healthcare** - Medical tools development and cosmetic materials
2. **Energy** - Electric mobility and hydrogen fuel cell technology
3. **Nanotechnology** - Nanosheet, nanotube, and nanoparticle research
4. **Manufacturing** - Industry 4.0 and automation solutions
5. **Aerospace** - Advanced materials and propulsion systems
6. **Agriculture** - Smart farming and precision agriculture

## 🏢 Company Information

**ZEOLF** - Advanced R&D Solutions  
**Location**: KK31Ave Kicukiro, Kigali, Rwanda  
**Phone**: +250791566545  
**Email**: consult@zeolf.com  

## 🔧 Development

### Database Operations
```bash
# Push schema changes
npm run db:push

# Generate migrations
npm run db:generate

# View database studio
npm run db:studio
```

### Build for Production
```bash
npm run build
```

## 📄 License

This project is proprietary software owned by ZEOLF.

## 🤝 Contributing

This is a private project. For internal development inquiries, contact the development team.

---

### Built by the ZEOLF Development Team