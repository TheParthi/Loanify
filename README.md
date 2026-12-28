# Loanify

**Live demo: https://theparthi.github.io/Loanify/**

> Loanify is a student project. It is not a lender, it has no licence, and nothing in it is a loan offer or a credit decision. Use made-up details only.

The live demo runs fully in your browser:

- **Check** a loan against six example rules, with the EMI, what failed, and what would change the result
- **Documents:** choose an ID, payslip and bank statement (PDF or picture). The page reads them, compares the name, age and income with what was entered, and runs the check again. A lower payslip amount replaces the income you typed
- **History** of every step for each application, and a PDF summary
- **Admin demo:** report, search, approve or reject, and CSV export

Files are never uploaded. Only the findings are saved in your browser, not the file or full ID numbers. To read a picture or a scan, the page first downloads a text reader. It cannot tell a real document from a fake one, reads English only, and contacts no bank or government office. The assistant matches keywords. The admin sign-in protects nothing. The backend described below is not used by the demo.

To rebuild the demo into `docs/`, run `npm ci`, then `node scripts/build-pages.mjs`.

The text below is the original project write-up. Read "NBFC", "real AI" and "production-ready" there as the goals of the project, not as facts about a real company.

## Original write-up: AI-Driven Loan Automation System

## 🚀 Complete System Overview

This is a production-ready AI-driven NBFC loan automation system with dual interfaces for customers and administrators.

### ✅ Features Implemented

#### 🧍 Customer Interface (No Login Required)
- **Instant Eligibility Check** at `/eligibility`
- **AI Chat Assistant** at `/chat` 
- **Document Upload** at `/upload`
- **Results Page** at `/result`
- Real-time AI processing with page transitions
- PDF generation with watermarks
- Reference ID system for bank visits

#### 👨💼 Admin Dashboard (Secure Access)
- **Real-time Dashboard** at `/dashboard/admin`
- Live application data from backend
- Export functionality (CSV)
- Auto-refresh every 30 seconds
- Search and filter capabilities
- Professional analytics and metrics

#### 🤖 AI Agent Orchestration Backend
- **Master Agent**: Orchestrates entire workflow
- **Verification Agent**: KYC validation
- **Sales Agent**: Loan negotiation
- **Underwriting Agent**: Approval/rejection decisions
- **Upload Agent**: Document processing
- **Sanction Letter Agent**: PDF generation
- **Rejection Agent**: Rejection reports

### 🔧 Technical Stack

**Frontend:**
- Next.js 14 with TypeScript
- Tailwind CSS for styling
- Shadcn/ui components
- Real-time page transitions

**Backend:**
- Node.js + Express
- SQLite (H2-like in-memory database)
- PDF generation with PDFKit
- File upload with Multer
- RESTful API endpoints

**Database Schema:**
- `customers` - applicant information
- `loan_requests` - loan details and status
- `agent_logs` - AI agent action logs

### 🎯 Smart Decision Logic

**Underwriting Algorithm:**
- Credit score ≥ 700 + loan ≤ preapproved limit → **Auto Approve**
- Credit score ≥ 700 + loan ≤ 2× limit → **Request Salary Slip**
- Credit score < 700 or loan > 2× limit → **Reject**

**Learning Mechanism:**
- Dynamically adjusts approval threshold
- Based on last 20 successful applications
- Updates threshold = average credit score - 10

### 🚀 Getting Started

#### 1. Start Backend Server
```bash
cd backend
npm install
npm start
```
Backend runs on: http://localhost:5000

#### 2. Start Frontend
```bash
npm install
npm run dev
```
Frontend runs on: http://localhost:3000

### 📊 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/register` | POST | Register new customer |
| `/loan/apply` | POST | Apply for loan (Master Agent) |
| `/upload/salary` | POST | Upload salary slip |
| `/loan/status/:id` | GET | Get loan status |
| `/report/:id` | GET | Download PDF report |
| `/admin/applications` | GET | Get all applications |

### 🔄 Page Flow

**Customer Journey:**
1. Home → Eligibility Check
2. AI processes → Page transition based on decision
3. If salary slip needed → Upload page
4. Final result → Sanction/Rejection page

**Admin Journey:**
1. Admin Portal → Real-time dashboard
2. View applications → Export data
3. Auto-refresh for live updates

### 🎨 UI Features

- **Professional Design**: Bank-grade interface
- **Responsive**: Works on all devices
- **Real-time Updates**: Live data refresh
- **Color-coded Status**: Visual status indicators
- **Export Functionality**: CSV download
- **Search & Filter**: Advanced filtering
- **PDF Generation**: Watermarked documents

### 🔒 Security Features

- Input validation and sanitization
- File upload restrictions (PDF only, 2MB max)
- Error handling with fallbacks
- Secure API endpoints

### 📈 System Intelligence

- **Real AI Decisions**: No mock responses
- **Dynamic Learning**: Threshold adjustment
- **Audit Trail**: Complete agent logging
- **Performance Metrics**: Live analytics

### 🌟 Professional Features

- Auto-refresh dashboard
- CSV export functionality
- Real-time status updates
- Professional PDF reports
- Reference ID system
- Branch-wise analytics
- Approval rate tracking

## 🎯 System Status

✅ **Frontend**: 100% Complete and Professional
✅ **Backend**: AI Agents with Real Logic
✅ **Database**: H2-like SQLite Implementation
✅ **Integration**: Seamless Frontend-Backend
✅ **Features**: All Requirements Implemented
✅ **UI/UX**: Bank-grade Professional Design

Earlier address, now showing the same demo: https://loanifynbfc.netlify.app/


