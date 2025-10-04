# PE Command - Private Equity Operating System

## Overview

PE Command is an AI-powered operating system designed for private equity firms, holding companies, and family offices to manage their entire investment lifecycle. The platform consolidates deal sourcing, financial modeling, portfolio management, and exit optimization into a unified intelligence platform. The system aims to replace multiple disconnected tools and analyst teams with one AI-powered brain, targeting $25K-100K/month SaaS revenue with $50K-150K implementation fees.

The application provides four core modules:
1. **Acquisition Engine** - AI-powered deal sourcing and scoring with automated due diligence
2. **Growth Engine** - Portfolio monitoring with real-time KPIs and AI-driven insights
3. **Exit Engine** - Market timing optimization and buyer matching (planned)
4. **Chat Interface** - Natural language interaction for all platform features

## Recent Changes

**October 4, 2025 - Critical Fixes and Feature Completion**
- ✅ Added complete target company creation form with validation (name required, URL format, numeric revenue)
- ✅ Implemented AI scoring trigger button for each unscored company
- ✅ Converted DCF Calculator to accept full user inputs (5-year projections, WACC, terminal growth, margins)
- ✅ Added client-side and server-side validation to prevent division-by-zero (WACC > terminal growth requirement)
- ✅ Enhanced SESSION_SECRET security with stderr warnings when environment variable is missing
- ✅ Verified pdfplumber dependency is installed for document processing
- ✅ All workflows running successfully, application ready for API key configuration

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack**: React 18 with TypeScript, utilizing modern React patterns with functional components and hooks.

**Routing Strategy**: React Router DOM for client-side routing with protected routes. Authentication state is managed at the App level and persisted in localStorage, with route guards redirecting unauthenticated users to the login page.

**State Management**: Local component state using React hooks (useState, useEffect). No global state management library is currently implemented. Authentication token is stored in localStorage and passed via Authorization headers.

**UI Framework**: Tailwind CSS v4 for styling with PostCSS processing. The design system uses a blue-900 primary color scheme with utility-first CSS approach.

**Data Visualization**: Recharts library for financial charts and data visualization needs.

**API Communication**: Axios for HTTP requests with token-based authentication. API calls proxy through Vite dev server to backend at localhost:8000.

### Backend Architecture

**Framework**: FastAPI with async/await support for high-performance async operations. The application uses Python 3.11+ features.

**API Structure**: RESTful API with modular route organization:
- `/api/auth` - User authentication and registration
- `/api/targets` - Acquisition target management
- `/api/portfolio` - Portfolio company operations
- `/api/chat` - AI chat interactions
- `/api/valuation` - DCF calculations and financial modeling
- `/api/documents` - Document upload and processing

**Authentication**: JWT-based authentication using OAuth2 password flow. Tokens are signed with HS256 algorithm using a SESSION_SECRET environment variable. Password hashing uses bcrypt via passlib.

**Database ORM**: SQLAlchemy with declarative base for database models. Sessions use dependency injection pattern for database access.

**CORS Configuration**: Permissive CORS allowing all origins (should be restricted in production).

### Data Storage

**Primary Database**: PostgreSQL accessed via SQLAlchemy ORM with the following schema:

**Core Tables**:
- `users` - User accounts with role-based access (admin/analyst/viewer) and subscription tiers
- `target_companies` - Acquisition targets with AI scoring and status tracking
- `portfolio_companies` - Acquired companies with health metrics and exit readiness scores
- `financial_statements` - Time-series financial data (income, balance sheet, cash flow)
- `notifications` - Alert system for high-priority events

**Key Design Decisions**:
- Enum types for status fields (CompanyStatus, UserRole, SubscriptionTier, etc.) to ensure data consistency
- Timestamp tracking with server-side defaults using `func.now()`
- Nullable fields for progressive data enrichment as information becomes available
- Separate tables for targets vs. portfolio companies rather than a status-based unified table

**Database Connection**: Connection pooling with pre-ping enabled and 300-second recycle time to handle stale connections.

### AI & Machine Learning Integration

**Multi-Provider Strategy**: The system uses different AI providers for specialized tasks:

**OpenAI GPT-4o** (via OpenAI SDK):
- AI chat interface for natural language queries
- Company scoring and investment analysis
- Structured JSON output using response_format parameter
- Used in: `ai_chat.py`, `ai_scoring.py`

**Anthropic Claude 3.5 Sonnet** (via Anthropic SDK):
- Document processing and financial data extraction from PDFs
- Complex financial statement analysis
- Used in: `document_processor.py`

**Financial Calculations**: Custom Python implementations for:
- DCF (Discounted Cash Flow) valuation models
- Free cash flow projections
- Terminal value calculations
- Sensitivity analysis tables
- Excel export with formulas using openpyxl

**Design Rationale**: Multi-provider approach allows leveraging each AI's strengths - OpenAI for conversational and scoring tasks, Claude for document understanding.

### External Dependencies

**AI Services**:
- OpenAI API (GPT-4o model) - Requires `OPENAI_API_KEY` environment variable
- Anthropic API (Claude 3.5 Sonnet) - Requires `ANTHROPIC_API_KEY` environment variable

**Database**:
- PostgreSQL 15 - Connection string via `DATABASE_URL` environment variable
- Future consideration: TimescaleDB extension for time-series financial data (mentioned in requirements but not yet implemented)

**Document Processing**:
- pdfplumber for PDF text extraction
- openpyxl for Excel file generation with formulas

**Security**:
- JWT token signing requires `SESSION_SECRET` environment variable (falls back to insecure default with warning)
- Passlib with bcrypt for password hashing

**Development Tools**:
- Vite as build tool and dev server with React plugin
- TypeScript for type safety
- Proxy configuration routes `/api` requests to port 8000 backend

**Missing Integrations** (mentioned in requirements but not implemented):
- Redis for caching and real-time data
- Celery + RabbitMQ for background jobs
- News API and Crunchbase for deal sourcing
- WebSocket for real-time streaming
- TimescaleDB extension
- Prophet, XGBoost, scikit-learn for advanced ML models
- Web scraping tools (Beautiful Soup, Selenium)

**Deployment**: Designed for Replit deployment with autoscaling capability. Vite dev server configured to bind to 0.0.0.0:5000 for external access.