# Invo - AI-Powered Invoicing Platform

A modern, production-ready SaaS web application for Indian freelancers and small businesses to create GST-compliant invoices, manage clients, track payments, and automate follow-ups with AI-powered features.

## 🌐 Live Demo

**Coming Soon** - Deploy to Vercel

## ✨ Features

- **🔐 Secure Authentication** - Powered by Clerk with email/password and social login
- **📄 GST-Compliant Invoices** - Create professional invoices with automatic GST calculations (0%, 5%, 12%, 18%, 28%)
- **👥 Client Management** - Store and manage client information including GSTIN
- **💳 Payment Integration** - Generate Razorpay payment links directly from invoices
- **📧 AI-Powered Reminders** - Send personalized payment reminder emails using Google Gemini AI
- **📥 PDF Generation** - Download professional PDF invoices with company branding
- **📊 Dashboard Analytics** - Track total invoices, revenue, pending payments, and clients
- **🎯 Freemium Model** - Free plan (5 invoices/month) and Pro plan (unlimited)
- **🔄 Real-time Updates** - Instant status updates and notifications
- **📱 Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices
- **🎨 Modern UI** - Clean, professional interface built with Tailwind CSS

## 🛠️ Tech Stack

| Technology | Purpose | Version |
|------------|---------|---------|
| **Next.js 14** | React framework with App Router | ^14.0.0 |
| **TypeScript** | Type-safe development | ^5.0.0 |
| **Tailwind CSS** | Utility-first styling | ^3.4.0 |
| **Prisma** | Database ORM | ^5.0.0 |
| **Neon (PostgreSQL)** | Serverless database | - |
| **Clerk** | Authentication & user management | ^5.0.0 |
| **Google Gemini AI** | AI-powered email generation | ^0.1.0 |
| **Razorpay** | Payment gateway integration | ^2.9.0 |
| **@react-pdf/renderer** | PDF generation | ^3.4.0 |
| **Nodemailer** | Email sending | ^6.9.0 |

## 🏗️ Architecture Overview

Invo follows a modern full-stack architecture:

- **Frontend**: Next.js 14 App Router with React Server Components
- **Backend**: Next.js API Routes for RESTful endpoints
- **Database**: PostgreSQL (Neon) with Prisma ORM
- **Authentication**: Clerk with webhook-based user sync
- **AI Integration**: Google Gemini API for content generation
- **Payment Processing**: Razorpay Payment Links API
- **Email Service**: Nodemailer with Gmail SMTP

### Key Design Patterns

- **Server Components**: Leverage React Server Components for optimal performance
- **API Route Handlers**: RESTful API design with proper error handling
- **Middleware Protection**: Clerk middleware for route-level authentication
- **Singleton Pattern**: Prisma client singleton to prevent connection pooling issues
- **Component Composition**: Reusable UI components with consistent design system

## 📁 Folder Structure

```
invo/
├── app/
│   ├── (auth)/                      # Authentication routes (public)
│   │   ├── sign-in/[[...sign-in]]/
│   │   │   └── page.tsx            # Sign-in page
│   │   └── sign-up/[[...sign-up]]/
│   │       └── page.tsx            # Sign-up page
│   ├── (dashboard)/                 # Protected dashboard routes
│   │   ├── layout.tsx              # Dashboard layout with sidebar
│   │   ├── dashboard/
│   │   │   └── page.tsx            # Main dashboard with stats
│   │   ├── clients/
│   │   │   ├── page.tsx            # Client list and management
│   │   │   └── new/page.tsx        # Add new client (redirects)
│   │   ├── invoices/
│   │   │   ├── page.tsx            # Invoice list with filters
│   │   │   ├── new/page.tsx        # Create new invoice
│   │   │   └── [id]/page.tsx       # Invoice detail view
│   │   └── settings/
│   │       └── page.tsx            # User settings and plan info
│   ├── api/
│   │   ├── webhooks/
│   │   │   └── clerk/route.ts      # Clerk user sync webhook
│   │   ├── clients/
│   │   │   ├── route.ts            # GET all, POST create
│   │   │   └── [id]/route.ts       # GET, PATCH, DELETE client
│   │   ├── invoices/
│   │   │   ├── route.ts            # GET all, POST create
│   │   │   └── [id]/
│   │   │       ├── route.ts        # GET, PATCH, DELETE invoice
│   │   │       ├── pdf/route.ts    # Generate PDF
│   │   │       └── remind/route.ts # Send AI reminder
│   │   └── razorpay/
│   │       └── create-link/route.ts # Create payment link
│   ├── layout.tsx                   # Root layout with ClerkProvider
│   ├── page.tsx                     # Home page (redirects)
│   └── globals.css                  # Global styles
├── components/
│   ├── ui/                          # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Modal.tsx
│   │   ├── Table.tsx
│   │   ├── Input.tsx
│   │   └── Toast.tsx
│   ├── dashboard/
│   │   ├── Sidebar.tsx             # Navigation sidebar
│   │   ├── Topbar.tsx              # Page header
│   │   └── StatsCard.tsx           # Dashboard stat cards
│   ├── invoices/
│   │   ├── InvoiceForm.tsx         # Create/edit invoice form
│   │   ├── InvoiceTable.tsx        # Invoice list table
│   │   ├── InvoiceDetail.tsx       # Single invoice view
│   │   └── InvoicePDF.tsx          # PDF template
│   └── clients/
│       ├── ClientForm.tsx          # Create/edit client form
│       └── ClientTable.tsx         # Client list table
├── lib/
│   ├── prisma.ts                    # Prisma client singleton
│   ├── gemini.ts                    # Gemini AI helper
│   ├── razorpay.ts                  # Razorpay helper
│   ├── mailer.ts                    # Nodemailer helper
│   ├── gst.ts                       # GST calculation utilities
│   ├── invoice-number.ts            # Auto invoice numbering
│   └── invoice-limit.ts             # Freemium plan logic
├── prisma/
│   └── schema.prisma                # Database schema
├── middleware.ts                    # Clerk auth middleware
├── .env.example                     # Environment variables template
├── .env.local                       # Local environment (not committed)
├── tailwind.config.ts               # Tailwind configuration
├── next.config.ts                   # Next.js configuration
├── package.json                     # Dependencies
└── README.md                        # This file
```

## 🗄️ Database Schema

### User Model
Stores authenticated user information synced from Clerk.

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (cuid) | Primary key |
| `clerkId` | String (unique) | Clerk user ID |
| `name` | String | User's full name |
| `email` | String (unique) | User's email address |
| `plan` | String | Subscription plan (free/pro/business) |
| `createdAt` | DateTime | Account creation timestamp |

### Client Model
Stores client/customer information.

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (cuid) | Primary key |
| `userId` | String | Foreign key to User |
| `name` | String | Client name |
| `email` | String | Client email |
| `phone` | String? | Client phone number (optional) |
| `address` | String? | Client address (optional) |
| `gstin` | String? | GST Identification Number (optional) |
| `createdAt` | DateTime | Record creation timestamp |

### Invoice Model
Stores invoice information with line items.

| Field | Type | Description |
|-------|------|-------------|
| `id` | String (cuid) | Primary key |
| `invoiceNumber` | String (unique) | Auto-generated (INV-0001, INV-0002...) |
| `userId` | String | Foreign key to User |
| `clientId` | String | Foreign key to Client |
| `items` | Json | Array of line items |
| `subtotal` | Float | Sum of all items |
| `gstRate` | Float | GST percentage (0, 5, 12, 18, 28) |
| `gstAmount` | Float | Calculated GST amount |
| `totalAmount` | Float | Subtotal + GST |
| `status` | String | pending/paid/overdue |
| `dueDate` | DateTime | Payment due date |
| `notes` | String? | Additional notes (optional) |
| `razorpayLink` | String? | Payment link URL (optional) |
| `createdAt` | DateTime | Invoice creation timestamp |
| `updatedAt` | DateTime | Last update timestamp |

**Relationships:**
- User → Clients (one-to-many)
- User → Invoices (one-to-many)
- Client → Invoices (one-to-many)
- All relationships have cascade delete

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Neon PostgreSQL database
- Clerk account for authentication
- Google Gemini API key
- Razorpay account
- Gmail account with App Password

### Step-by-Step Setup

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd invo
```

#### 2. Install Dependencies

```bash
npm install
```

#### 3. Set Up Neon Database

1. Go to [Neon Console](https://console.neon.tech/)
2. Create a new project
3. Copy the connection string (starts with `postgresql://`)

#### 4. Set Up Clerk Authentication

1. Go to [Clerk Dashboard](https://dashboard.clerk.com/)
2. Create a new application
3. Copy the publishable key and secret key
4. Go to Webhooks → Add Endpoint
5. Set URL to `https://your-domain.com/api/webhooks/clerk`
6. Subscribe to `user.created` event
7. Copy the webhook secret

#### 5. Set Up Google Gemini API

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create an API key
3. Copy the key

#### 6. Set Up Razorpay

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Navigate to Settings → API Keys
3. Generate keys for Test Mode
4. Copy Key ID and Key Secret

#### 7. Set Up Gmail SMTP

1. Go to your Google Account settings
2. Enable 2-Step Verification
3. Generate an App Password for "Mail"
4. Copy the 16-character password

#### 8. Configure Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in all values:

```env
DATABASE_URL=postgresql://user:password@host/database

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

GEMINI_API_KEY=AIza...

RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...

GMAIL_USER=your-email@gmail.com
GMAIL_PASS=your-16-char-app-password

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

#### 9. Initialize Database

```bash
npx prisma generate
npx prisma db push
```

#### 10. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📡 API Reference

### Authentication
All API routes except `/api/webhooks/*` require authentication via Clerk.

### Clients

#### `GET /api/clients`
Get all clients for the authenticated user.

**Response:**
```json
[
  {
    "id": "clxxx",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91 98765 43210",
    "address": "123 Street, City",
    "gstin": "22AAAAA0000A1Z5",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### `POST /api/clients`
Create a new client.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91 98765 43210",
  "address": "123 Street, City",
  "gstin": "22AAAAA0000A1Z5"
}
```

#### `GET /api/clients/[id]`
Get a single client by ID.

#### `PATCH /api/clients/[id]`
Update a client.

#### `DELETE /api/clients/[id]`
Delete a client (cascades to invoices).

### Invoices

#### `GET /api/invoices`
Get all invoices for the authenticated user with client details.

**Response:**
```json
[
  {
    "id": "clxxx",
    "invoiceNumber": "INV-0001",
    "client": {
      "id": "clxxx",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "items": [...],
    "subtotal": 10000,
    "gstRate": 18,
    "gstAmount": 1800,
    "totalAmount": 11800,
    "status": "pending",
    "dueDate": "2024-02-01T00:00:00.000Z",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### `POST /api/invoices`
Create a new invoice. Enforces freemium limits.

**Request Body:**
```json
{
  "clientId": "clxxx",
  "items": [
    {
      "description": "Web Development",
      "quantity": 10,
      "rate": 1000,
      "amount": 10000
    }
  ],
  "gstRate": 18,
  "dueDate": "2024-02-01",
  "notes": "Payment terms: Net 30"
}
```

**Error Response (Free Plan Limit):**
```json
{
  "error": "Free plan limit reached. Please upgrade to Pro."
}
```

#### `GET /api/invoices/[id]`
Get a single invoice with full details.

#### `PATCH /api/invoices/[id]`
Update invoice status, notes, or payment link.

**Request Body:**
```json
{
  "status": "paid"
}
```

#### `DELETE /api/invoices/[id]`
Delete an invoice.

#### `GET /api/invoices/[id]/pdf`
Generate and download PDF invoice.

**Response:** Binary PDF file with `Content-Disposition: attachment`

#### `POST /api/invoices/[id]/remind`
Send AI-generated payment reminder email.

**Response:**
```json
{
  "success": true,
  "message": "Reminder sent successfully"
}
```

### Razorpay

#### `POST /api/razorpay/create-link`
Create a Razorpay payment link for an invoice.

**Request Body:**
```json
{
  "invoiceId": "clxxx"
}
```

**Response:**
```json
{
  "paymentLink": "https://rzp.io/l/xxxxx",
  "message": "Payment link created successfully"
}
```

### Webhooks

#### `POST /api/webhooks/clerk`
Clerk webhook endpoint for user sync. Handles `user.created` event.

## 💎 Freemium Plan Logic

### Free Plan
- **Limit:** 5 invoices per month
- **Reset:** Monthly (based on calendar month)
- **Enforcement:** API-level check in `POST /api/invoices`
- **Implementation:** `lib/invoice-limit.ts`

### Pro/Business Plans
- **Limit:** Unlimited invoices
- **Additional Features:** Priority support, custom branding, analytics

### Usage Tracking
```typescript
// Check if user can create invoice
const canCreate = await checkInvoiceLimit(userId);

// Get current usage
const usage = await getInvoiceUsage(userId);
// Returns: { used: 3, limit: 5 } or { used: 150, limit: null }
```

## 🚀 Deployment on Vercel

### Prerequisites
- GitHub repository
- Vercel account

### Steps

1. **Push Code to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

2. **Import to Vercel**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "Add New" → "Project"
   - Import your GitHub repository

3. **Configure Environment Variables**
   - In Vercel project settings, add all variables from `.env.local`
   - Update `NEXT_PUBLIC_APP_URL` to your Vercel domain

4. **Update Clerk Webhook**
   - In Clerk Dashboard, update webhook URL to `https://your-domain.vercel.app/api/webhooks/clerk`

5. **Deploy**
   - Vercel will automatically deploy on every push to main branch

### Post-Deployment

1. Run database migrations:
```bash
npx prisma db push
```

2. Test all features:
   - Sign up/Sign in
   - Create client
   - Create invoice
   - Generate PDF
   - Send reminder
   - Create payment link

## 🌍 Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Neon PostgreSQL connection string | `postgresql://user:pass@host/db` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key (public) | `pk_test_...` |
| `CLERK_SECRET_KEY` | Clerk secret key (server-only) | `sk_test_...` |
| `CLERK_WEBHOOK_SECRET` | Clerk webhook signing secret | `whsec_...` |
| `GEMINI_API_KEY` | Google Gemini API key | `AIza...` |
| `RAZORPAY_KEY_ID` | Razorpay Key ID | `rzp_test_...` |
| `RAZORPAY_KEY_SECRET` | Razorpay Key Secret | `...` |
| `GMAIL_USER` | Gmail address for sending emails | `your-email@gmail.com` |
| `GMAIL_PASS` | Gmail App Password (16 chars) | `abcd efgh ijkl mnop` |
| `NEXT_PUBLIC_APP_URL` | Application base URL | `http://localhost:3000` |

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Use TypeScript strict mode
- Follow ESLint rules
- Write meaningful commit messages
- Add comments for complex logic
- Update documentation for new features

### Testing
- Test all features locally before submitting PR
- Ensure no TypeScript errors (`npm run build`)
- Verify responsive design on mobile/tablet

## 📄 License

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2024 Invo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [Clerk](https://clerk.com/) - Authentication & User Management
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [Neon](https://neon.tech/) - Serverless Postgres
- [Google Gemini](https://ai.google.dev/) - AI-powered content generation
- [Razorpay](https://razorpay.com/) - Payment Gateway
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

---

**Built with ❤️ for Indian freelancers and small businesses**

For support or questions, please open an issue on GitHub.