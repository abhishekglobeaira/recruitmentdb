import React from 'react';
import { Candidate } from '../types';
import {
  Users,
  FileCheck,
  UserCheck,
  UserX,
  Share2,
  Clock,
  TrendingUp,
  Award,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface SummaryViewProps {
  candidates: Candidate[];
}

export const SummaryView: React.FC<SummaryViewProps> = ({ candidates }) => {
  // 1. Calculate Core Metrics
  const totalReceived = candidates.length;
  
  const totalResumesScreened = candidates.filter(
    (c) => c.resumeScreeningStatus === 'Shortlisted' || c.resumeScreeningStatus === 'Rejected'
  ).length;

  const totalResumesShortlisted = candidates.filter(
    (c) => c.resumeScreeningStatus === 'Shortlisted'
  ).length;

  const totalCandidatesScreened = candidates.filter(
    (c) => c.overallScreeningStatus && c.overallScreeningStatus !== 'Pending'
  ).length;

  const totalCandidatesForwarded = candidates.filter(
    (c) => c.finalDecision === 'Forwarded'
  ).length;

  // Total Candidates Rejected includes those rejected at Stage 1, Stage 2, or Stage 3
  const totalCandidatesRejected = candidates.filter(
    (c) =>
      c.resumeScreeningStatus === 'Rejected' ||
      c.overallScreeningStatus === 'Fail' ||
      c.finalDecision === 'Rejected'
  ).length;

  const pendingResponses = candidates.filter(
    (c) => c.forwardedToCompany && c.companyResponse === 'Pending'
  ).length;

  const selectedCandidates = candidates.filter(
    (c) => c.finalStatus === 'Selected' || c.companyResponse === 'Selected'
  ).length;

  const rejectedByCompany = candidates.filter(
    (c) => c.companyResponse === 'Rejected'
  ).length;

  // 2. Prepare Tech Profile Wise Counts
  const techProfileCountsMap: { [key: string]: number } = {};
  candidates.forEach((c) => {
    if (c.techProfile) {
      techProfileCountsMap[c.techProfile] = (techProfileCountsMap[c.techProfile] || 0) + 1;
    }
  });
  const techProfileData = Object.keys(techProfileCountsMap).map((key) => ({
    name: key,
    value: techProfileCountsMap[key],
  }));

  // Colors for the Pie Chart
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6'];

  // 3. Prepare Company-wise Submitted Candidates data
  // Group by company name and count outcomes
  const companySummaryMap: {
    [key: string]: { name: string; Pending: number; Shortlisted: number; Rejected: number; InterviewScheduled: number; Selected: number; OnHold: number; Total: number }
  } = {};

  candidates.forEach((c) => {
    if (c.forwardedToCompany && c.companyName) {
      const comp = c.companyName;
      if (!companySummaryMap[comp]) {
        companySummaryMap[comp] = {
          name: comp,
          Pending: 0,
          Shortlisted: 0,
          Rejected: 0,
          InterviewScheduled: 0,
          Selected: 0,
          OnHold: 0,
          Total: 0,
        };
      }
      companySummaryMap[comp].Total += 1;
      const resp = c.companyResponse || 'Pending';
      if (resp === 'Pending') companySummaryMap[comp].Pending += 1;
      else if (resp === 'Shortlisted') companySummaryMap[comp].Shortlisted += 1;
      else if (resp === 'Rejected') companySummaryMap[comp].Rejected += 1;
      else if (resp === 'Interview Scheduled') companySummaryMap[comp].InterviewScheduled += 1;
      else if (resp === 'Selected') companySummaryMap[comp].Selected += 1;
      else if (resp === 'On Hold') companySummaryMap[comp].OnHold += 1;
    }
  });

  const companySummaryData = Object.values(companySummaryMap).sort((a, b) => b.Total - a.Total);

  return (
    <div className="space-y-6" id="summary-view-dashboard">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4" id="kpi-cards-grid">
        {/* Total Received */}
        <div id="kpi-total-received" className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-start gap-3 hover:shadow-md transition-shadow">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 block uppercase tracking-wider">Received</span>
            <span className="text-xl font-bold text-slate-800 block mt-0.5">{totalReceived}</span>
            <span className="text-[10px] text-indigo-500 font-medium block mt-1">Total Resumes</span>
          </div>
        </div>

        {/* Resumes Screened */}
        <div id="kpi-resumes-screened" className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-start gap-3 hover:shadow-md transition-shadow">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600">
            <FileCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 block uppercase tracking-wider">Screened</span>
            <span className="text-xl font-bold text-slate-800 block mt-0.5">{totalResumesScreened}</span>
            <span className="text-[10px] text-slate-400 font-medium block mt-1">
              {totalReceived > 0 ? `${Math.round((totalResumesScreened / totalReceived) * 100)}%` : '0%'} of total
            </span>
          </div>
        </div>

        {/* Resumes Shortlisted */}
        <div id="kpi-resumes-shortlisted" className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-start gap-3 hover:shadow-md transition-shadow">
          <div className="p-2.5 rounded-lg bg-sky-50 text-sky-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 block uppercase tracking-wider">Shortlisted</span>
            <span className="text-xl font-bold text-slate-800 block mt-0.5">{totalResumesShortlisted}</span>
            <span className="text-[10px] text-sky-500 font-medium block mt-1">
              {totalResumesScreened > 0 ? `${Math.round((totalResumesShortlisted / totalResumesScreened) * 100)}%` : '0%'} screen-in rate
            </span>
          </div>
        </div>

        {/* Candidates Evaluated */}
        <div id="kpi-candidates-screened" className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-start gap-3 hover:shadow-md transition-shadow">
          <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 block uppercase tracking-wider">Evaluated</span>
            <span className="text-xl font-bold text-slate-800 block mt-0.5">{totalCandidatesScreened}</span>
            <span className="text-[10px] text-amber-500 font-medium block mt-1">
              Technical Screenings
            </span>
          </div>
        </div>

        {/* Forwarded to Clients */}
        <div id="kpi-candidates-forwarded" className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-start gap-3 hover:shadow-md transition-shadow font-sans">
          <div className="p-2.5 rounded-lg bg-violet-50 text-violet-600">
            <Share2 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 block uppercase tracking-wider">Forwarded</span>
            <span className="text-xl font-bold text-slate-800 block mt-0.5">{totalCandidatesForwarded}</span>
            <span className="text-[10px] text-violet-500 font-medium block mt-1">To Client Companies</span>
          </div>
        </div>
      </div>

      {/* Second Line of Metrics Cards (Specific Client Response KPIs) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="kpi-detailed-row">
        {/* Selected Candidates */}
        <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-full bg-emerald-500 text-white">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-emerald-600 uppercase block">Selected Candidates</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-emerald-800">{selectedCandidates}</span>
              <span className="text-xs text-emerald-600 font-medium">Joined / Offered</span>
            </div>
          </div>
        </div>

        {/* Pending Client Response */}
        <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-full bg-amber-500 text-white">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-amber-600 uppercase block">Pending Responses</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-amber-800">{pendingResponses}</span>
              <span className="text-xs text-amber-600 font-medium">Awaiting feedback</span>
            </div>
          </div>
        </div>

        {/* Rejected by Client */}
        <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-full bg-rose-500 text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-rose-600 uppercase block">Rejected by Client</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-rose-800">{rejectedByCompany}</span>
              <span className="text-xs text-rose-600 font-medium">At client review</span>
            </div>
          </div>
        </div>

        {/* Total Rejections in Pipeline */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-full bg-slate-500 text-white">
            <UserX className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-600 uppercase block">Total Pipeline Rejections</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-slate-800">{totalCandidatesRejected}</span>
              <span className="text-xs text-slate-500 font-medium">Internal & External</span>
            </div>
          </div>
        </div>
      </div>

      {/* Graphical Dashboards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-charts-row">
        {/* Left Side: Client Submissions Table and Stats */}
        <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Building2 className="h-4.5 w-4.5 text-indigo-500" /> Company-wise Submissions & Status
            </h3>
            <p className="text-xs text-slate-500 mb-4">Tracking candidates submitted to client companies and their progress status.</p>
          </div>
          
          {companySummaryData.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs bg-slate-50 rounded-lg">
              No candidates forwarded to companies yet. Promote a candidate to Stage 4 to see client statistics.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-semibold bg-slate-50/50">
                      <th className="py-2 px-3 rounded-l-lg">Company Name</th>
                      <th className="py-2 px-2 text-center">Total</th>
                      <th className="py-2 px-2 text-center text-amber-600 bg-amber-50/30">Pending</th>
                      <th className="py-2 px-2 text-center text-indigo-600 bg-indigo-50/30">Interview</th>
                      <th className="py-2 px-2 text-center text-emerald-600 bg-emerald-50/30">Selected</th>
                      <th className="py-2 px-2 text-center text-rose-600 bg-rose-50/30 rounded-r-lg">Rejected</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {companySummaryData.map((comp) => (
                      <tr key={comp.name} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-semibold text-slate-700">{comp.name}</td>
                        <td className="py-2.5 px-2 text-center font-bold text-slate-600">{comp.Total}</td>
                        <td className="py-2.5 px-2 text-center font-medium text-amber-600 bg-amber-50/10">{comp.Pending}</td>
                        <td className="py-2.5 px-2 text-center font-medium text-indigo-600 bg-indigo-50/10">{comp.InterviewScheduled}</td>
                        <td className="py-2.5 px-2 text-center font-bold text-emerald-700 bg-emerald-50/10">{comp.Selected}</td>
                        <td className="py-2.5 px-2 text-center font-medium text-rose-600 bg-rose-50/10">{comp.Rejected}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Chart for Client status */}
              <div className="h-60 mt-2" id="company-submissions-barchart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={companySummaryData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                    />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar dataKey="Pending" name="Pending" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="InterviewScheduled" name="Interviews" stackId="a" fill="#6366f1" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="Selected" name="Selected" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="Rejected" name="Rejected" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Tech Profile Distribution (Donut Chart) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="h-4.5 w-4.5 text-indigo-500" /> Tech Profile-wise Candidate Count
            </h3>
            <p className="text-xs text-slate-500 mb-4">Total talent pool distributed by primary role and profile classification.</p>
          </div>

          {techProfileData.length === 0 ? (
            <div className="py-20 text-center text-slate-400 text-xs bg-slate-50 rounded-lg">
              No profiles available. Add a candidate to view distribution.
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="h-56 w-full relative" id="tech-profile-piechart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={techProfileData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {techProfileData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center Label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-extrabold text-slate-800">{totalReceived}</span>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Profiles</span>
                </div>
              </div>

              {/* Legend with percentages */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 w-full">
                {techProfileData.map((item, idx) => {
                  const percentage = Math.round((item.value / totalReceived) * 100);
                  return (
                    <div key={item.name} className="flex items-center gap-2 text-xs">
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      />
                      <span className="text-slate-600 truncate max-w-[100px]" title={item.name}>
                        {item.name}
                      </span>
                      <span className="text-slate-400 font-semibold ml-auto">{percentage}% ({item.value})</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
