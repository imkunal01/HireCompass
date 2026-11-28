import React from "react"
import Link from "next/link"
import { Metadata } from "next"
import LandingNavbar from "@/components/features/landing/landing-navbar"
import LandingFooter from "@/components/features/landing/landing-footer"
import { FileText, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Terms of Service | HireCompass",
  description: "Read the Terms of Service for using the HireCompass platform.",
}

export default function TermsOfServicePage() {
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
              <FileText className="h-5 w-5" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Terms of Service
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Last updated: November 6, 2026 • Effective Date: November 6, 2026
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm space-y-8 text-sm leading-relaxed text-slate-600">
          
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">1. Acceptance of Terms</h2>
            <p>
              By accessing or using HireCompass (&ldquo;hirecompass.vercel.app&rdquo;), you agree to be bound by these Terms of Service. If you do not agree to these terms, you should not access or use the application.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">2. Description of Service</h2>
            <p>
              HireCompass is a career and job application management platform designed to help students, developers, and job seekers track applications, organize resumes, prepare for technical interviews, and conduct cold outreach campaigns.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">3. User Accounts & Google Authentication</h2>
            <p>
              You may sign in to HireCompass using your verified Google account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">4. Permitted Use & Cold Outreach Rules</h2>
            <p>
              When utilizing the Cold Outreach module and connected Gmail integration:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>You may only send legitimate, targeted professional inquiries regarding job opportunities and internships.</li>
              <li>You agree not to use HireCompass to transmit unsolicited spam, mass commercial advertising, phishing material, or harmful communications.</li>
              <li>You agree to comply with all applicable anti-spam laws, including the CAN-SPAM Act and relevant local regulations.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">5. Intellectual Property</h2>
            <p>
              All software, design elements, algorithms, and documentation associated with HireCompass are the exclusive intellectual property of HireCompass. You retain full ownership of all resumes, cover letters, and notes that you upload or produce on the platform.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">6. Disclaimer of Warranties</h2>
            <p>
              HireCompass is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind, either express or implied. While we strive for continuous uptime and data accuracy, we do not guarantee employment or specific interview outcomes.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">7. Termination</h2>
            <p>
              We reserve the right to suspend or terminate accounts that violate these Terms or engage in malicious or abusive behavior. You may terminate your account at any time by requesting deletion.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">8. Contact Information</h2>
            <p>
              For legal inquiries or questions regarding these Terms of Service, please reach out to:
            </p>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
              <p className="font-semibold text-slate-900">HireCompass Support</p>
              <p>Email: <a href="mailto:kunaldhangar184@gmail.com" className="text-indigo-600 underline">kunaldhangar184@gmail.com</a></p>
            </div>
          </section>

        </div>
      </main>

      <LandingFooter />
    </div>
  )
}

