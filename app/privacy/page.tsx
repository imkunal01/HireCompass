import React from "react"
import Link from "next/link"
import { Metadata } from "next"
import LandingNavbar from "@/components/features/landing/landing-navbar"
import LandingFooter from "@/components/features/landing/landing-footer"
import { Shield, Lock, CheckCircle2, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Privacy Policy | HireCompass",
  description: "Learn how HireCompass collects, uses, and safeguards your personal data and Google user data.",
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-800 antialiased flex flex-col justify-between">
      <LandingNavbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <Shield className="h-5 w-5" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Privacy Policy
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Last updated: November 6, 2026 • Effective Date: November 6, 2026
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm space-y-8 text-sm leading-relaxed text-slate-600">
          
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">1. Introduction</h2>
            <p>
              HireCompass (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) is committed to protecting your privacy. This Privacy Policy explains how our platform collects, uses, discloses, and protects your information when you access or use HireCompass (accessible at{" "}
              <a href="https://hirecompass.vercel.app" className="text-indigo-600 underline">
                hirecompass.vercel.app
              </a>
              ) to track job applications, prepare for interviews, and manage career outreach.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">2. Information We Collect</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-slate-800">Account Credentials:</strong> When signing in with Google OAuth, we receive your verified email address, full name, profile picture, and Google ID to authenticate you securely.
              </li>
              <li>
                <strong className="text-slate-800">Job Search & Application Data:</strong> Job titles, companies, application statuses, interview rounds, salaries, notes, and study preparation progress that you voluntarily record.
              </li>
              <li>
                <strong className="text-slate-800">Resume & Portfolio Files:</strong> Resumes, project snippets, and CV documents uploaded to your private vault for ATS keyword analysis or recruiter email attachments.
              </li>
            </ul>
          </section>

          {/* Dedicated Google API Services Section (Required by Google OAuth Verification) */}
          <section className="space-y-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-indigo-600" />
              <h2 className="text-base font-bold text-indigo-950">
                3. Google User Data & Gmail API Policy
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-700">
              HireCompass offers an optional <strong>Cold Outreach</strong> feature allowing users to send personalized job inquiries directly to recruiters from their own Gmail accounts. When you explicitly connect your Gmail account, we request the following Google OAuth scope:
            </p>
            <div className="rounded-xl bg-white border border-indigo-200/80 p-3 font-mono text-xs text-indigo-900">
              https://www.googleapis.com/auth/gmail.send
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Limited Scope Usage:</strong> This permission is used exclusively to transmit emails that you have explicitly created, reviewed, and triggered to send.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Zero Inbox Access:</strong> We do <em>not</em> read, index, parse, search, or store any emails in your existing Gmail inbox or sent mail.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>No AI Training on Google User Data:</strong> Google workspace data accessed through the Gmail API is never used to train generalized AI models.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Google Limited Use Compliance:</strong> HireCompass&apos;s use and transfer to any other app of information received from Google APIs will adhere to the{" "}
                  <a
                    href="https://developers.google.com/terms/api-services-user-data-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 underline font-medium"
                  >
                    Google API Services User Data Policy
                  </a>
                  , including the Limited Use requirements.
                </span>
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">4. How We Use Your Information</h2>
            <p>Your data is used strictly to provide you with the HireCompass service:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Organizing and rendering your job application Kanban pipeline and analytics.</li>
              <li>Providing personalized behavioral practice and DSA preparation milestones.</li>
              <li>Sending authorized outreach emails on your behalf upon your direct manual confirmation.</li>
              <li>Notifying you of scheduled interviews and follow-up deadlines.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">5. Data Sharing & Third Parties</h2>
            <p>
              We do <strong>not</strong> sell, rent, monetize, or trade your personal data or Google account information to data brokers, advertisers, or any third parties. We only transmit data to essential service providers required for core operation:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Cloud Database:</strong> MongoDB Atlas (encrypted database storage).</li>
              <li><strong>Hosting:</strong> Vercel (encrypted HTTPS deployment infrastructure).</li>
              <li><strong>AI Acceleration:</strong> Groq Cloud LLM (for generative resume suggestions and STAR behavioral templates; prompts are transient and not retained for model training).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">6. Data Retention & Deletion</h2>
            <p>
              You maintain full ownership of your data. You may disconnect your Gmail account at any time from the Outreach settings page, which immediately revokes and purges all stored OAuth tokens. You may also request complete deletion of your account and application history by emailing our privacy team.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">7. Contact Us</h2>
            <p>
              If you have any questions or concerns regarding this Privacy Policy or your data, please contact:
            </p>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
              <p className="font-semibold text-slate-900">HireCompass Privacy Team</p>
              <p>Email: <a href="mailto:kunaldhangar184@gmail.com" className="text-indigo-600 underline">kunaldhangar184@gmail.com</a></p>
              <p>Website: <a href="https://hirecompass.vercel.app" className="text-indigo-600 underline">hirecompass.vercel.app</a></p>
            </div>
          </section>

        </div>
      </main>

      <LandingFooter />
    </div>
  )
}

