# Overview

MFITpersonal is a comprehensive fitness management system designed for both students and personal trainers. The application provides role-based dashboards with distinct functionality - students can track their workouts, progress, and communicate with trainers, while trainers have access to an advanced administrative interface for managing clients, creating workout plans, tracking progress, and handling business operations. The system features real-time analytics, financial management, communication tools, and a complete exercise library with workout templates.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses a modern React 18 setup with TypeScript for type safety. The UI is built using Tailwind CSS for styling and Shadcn UI components for consistent design patterns. Routing is handled by Wouter (React Router), and the application follows a component-based architecture with clear separation between student and admin interfaces.

State management is handled through multiple layers:
- **React Query** for server state management and caching
- **Zustand** for global client state
- **React Hook Form** for form state management
- **React Context** for authentication state

The frontend is organized with role-based page components, shared UI components, and feature-specific components under dedicated directories (admin, student, auth, modals).

## Backend Architecture
The backend follows a hybrid approach using both Express.js server routes and direct database connections:

**Express Server Layer:**
- Handles API routes for authentication, user management, and business logic
- Provides middleware for logging, error handling, and request processing
- Uses in-memory storage initially with interface abstraction for easy migration

**Database Layer:**
- PostgreSQL database with Drizzle ORM for type-safe queries
- Comprehensive schema supporting users, exercises, workout plans, progress tracking, appointments, messaging, and financial data
- Row Level Security (RLS) policies for data protection
- Support for both Neon Database and Supabase backends

## Authentication & Authorization
The system implements role-based authentication with two primary user types:
- **Students:** Access to personal dashboard, workout tracking, progress monitoring
- **Personal Trainers:** Full administrative access to manage students, create workout plans, view analytics

Authentication state is managed through React Context with persistent storage in localStorage. The backend validates user credentials and returns user objects without sensitive data.

## Data Architecture
The database schema supports a complete fitness management ecosystem:

**Core Entities:**
- Users with role-based permissions (student/trainer relationships)
- Exercise library with video/image support
- Workout templates and personalized workout plans
- Progress tracking with multiple measurement types
- Appointment scheduling system
- Messaging and notification systems
- Financial management (invoices, subscriptions)

**Key Relationships:**
- Trainers can have multiple students
- Workout plans are created from reusable templates
- Progress tracking links to students and specific metrics
- Appointments connect students and trainers with scheduling

## UI/UX Design System
The application uses a comprehensive design system built on:
- **Shadcn UI** components for consistent interface elements
- **Tailwind CSS** with custom CSS variables for theming
- **Responsive design** supporting mobile and desktop interfaces
- **Dark/light mode** support through CSS custom properties
- **Accessible components** following ARIA guidelines

# External Dependencies

## Database Services
- **PostgreSQL** - Primary database engine (supports both Neon and Supabase)
- **Drizzle ORM** - Type-safe database queries and schema management
- **Neon Database** - Serverless PostgreSQL option
- **Supabase** - Alternative backend-as-a-service with real-time features

## UI and Styling
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn UI** - Pre-built accessible component library
- **Radix UI** - Unstyled, accessible UI primitives
- **Lucide React** - Icon library

## State Management & Data Fetching
- **React Query (TanStack Query)** - Server state management and caching
- **Zustand** - Lightweight state management
- **React Hook Form** - Form state and validation

## Development Tools
- **Vite** - Build tool and development server
- **TypeScript** - Type safety and developer experience
- **ESBuild** - Fast JavaScript bundler
- **Drizzle Kit** - Database migration and management tools

## Charts and Visualization
- **Recharts** - Chart library for analytics and progress visualization

## Authentication & Security
- Custom authentication implementation with password hashing support
- Row Level Security (RLS) for database access control
- JWT token support for session management