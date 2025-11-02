"use client"; // This is the most important change for Next.js App Router

import React from "react";
import {
  useState,
  useMemo,
  FC,
  ReactNode,
  ChangeEvent,
  FormEvent,
} from "react";

// --- TypeScript Interfaces for Props and Data ---
interface Job {
  id: string;
  title: string;
  datePosted: string;
}

interface Applicant {
  name: string;
  email: string;
  phone: string;
  isRecommended: boolean;
  isRejected: boolean;
  skills: { [key: string]: number };
  testScores: { [key: string]: number };
}

interface CardProps {
  children: ReactNode;
  className?: string;
}

interface InputProps {
  id: string;
  type: string;
  placeholder: string;
  value: string | number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  label: string;
  className?: string;
}

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary" | "danger" | "success";
  fullWidth?: boolean;
  className?: string;
}

interface ProgressBarProps {
  value: number;
  color?: string;
}

interface TextAreaProps {
  id: string;
  placeholder: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  label: string;
  rows?: number;
}

// --- Mock Data ---
const mockJobs: Job[] = [
  { id: "JOB-001", title: "Senior React Developer", datePosted: "2025-09-24" },
  {
    id: "JOB-002",
    title: "Node.js Backend Engineer",
    datePosted: "2025-09-22",
  },
  { id: "JOB-003", title: "UI/UX Designer", datePosted: "2025-09-25" },
  { id: "JOB-004", title: "Senior React Developer", datePosted: "2025-09-15" },
  { id: "JOB-005", title: "DevOps Specialist", datePosted: "2025-08-30" },
];

const mockApplicants: { [key: string]: Applicant[] } = {
  "JOB-001": [
    {
      name: "Alice Johnson",
      email: "alice@example.com",
      phone: "123-456-7890",
      isRecommended: false,
      isRejected: false,
      skills: { React: 95, JavaScript: 90, HTML: 85, CSS: 80 },
      testScores: { coding: 92, quantitative: 88, logical: 95 },
    },
    {
      name: "Bob Williams",
      email: "bob@example.com",
      phone: "234-567-8901",
      isRecommended: false,
      isRejected: false,
      skills: { React: 80, JavaScript: 85, Node: 75, MongoDB: 70 },
      testScores: { coding: 78, quantitative: 80, logical: 85 },
    },
    {
      name: "Chloe Davis",
      email: "chloe@example.com",
      phone: "345-678-9012",
      isRecommended: false,
      isRejected: false,
      skills: { React: 90, JavaScript: 88, SQL: 85 },
      testScores: { coding: 90, quantitative: 90, logical: 88 },
    },
    {
      name: "Daniel White",
      email: "daniel@example.com",
      phone: "456-789-0123",
      isRecommended: false,
      isRejected: false,
      skills: { React: 85, JavaScript: 82, TailwindCSS: 90 },
      testScores: { coding: 85, quantitative: 75, logical: 92 },
    },
  ],
  "JOB-002": [
    {
      name: "Charlie Brown",
      email: "charlie@example.com",
      phone: "345-678-9012",
      isRecommended: false,
      isRejected: false,
      skills: { Node: 95, Express: 90, MongoDB: 88, API: 92 },
      testScores: { coding: 95, quantitative: 90, logical: 85 },
    },
  ],
  "JOB-003": [
    {
      name: "Diana Prince",
      email: "diana@example.com",
      phone: "456-789-0123",
      isRecommended: false,
      isRejected: false,
      skills: { Figma: 95, Sketch: 90, Photoshop: 85 },
      testScores: { coding: 70, quantitative: 85, logical: 95 },
    },
    {
      name: "Eve Adams",
      email: "eve@example.com",
      phone: "567-890-1234",
      isRecommended: false,
      isRejected: false,
      skills: { Figma: 90, AdobeXD: 92, Illustrator: 80 },
      testScores: { coding: 65, quantitative: 78, logical: 90 },
    },
    {
      name: "Frank Miller",
      email: "frank@example.com",
      phone: "678-901-2345",
      isRecommended: false,
      isRejected: false,
      skills: { Sketch: 95, InVision: 88, UI: 92 },
      testScores: { coding: 72, quantitative: 82, logical: 93 },
    },
  ],
  "JOB-004": [
    {
      name: "Grace Hopper",
      email: "grace@example.com",
      phone: "789-012-3456",
      isRecommended: false,
      isRejected: false,
      skills: { React: 98, JavaScript: 95, Redux: 90 },
      testScores: { coding: 98, quantitative: 95, logical: 96 },
    },
  ],
  "JOB-005": [],
};

const mockAnalysisData = {
  "JOB-001": {
    totalApplicants: 52,
    shortlistedApplicants: 4,
    experience: { "0-2 years": 10, "3-5 years": 22, "5+ years": 20 },
    shortlistedExperience: { "3-5 years": 2, "5+ years": 2 },
    allAvgScores: { coding: 75, quantitative: 70, logical: 80 },
    shortlistedAvgScores: { coding: 86.25, quantitative: 83.25, logical: 90 },
    shortlistedHighestScores: { coding: 92, quantitative: 90, logical: 95 },
    shortlistedSkillScores: {
      React: 87.5,
      JavaScript: 86.25,
      HTML: 85,
      CSS: 80,
      Node: 75,
      MongoDB: 70,
      SQL: 85,
      TailwindCSS: 90,
    },
  },
  "JOB-002": {
    totalApplicants: 78,
    shortlistedApplicants: 1,
    experience: { "0-2 years": 5, "3-5 years": 30, "5+ years": 43 },
    shortlistedExperience: { "5+ years": 1 },
    allAvgScores: { coding: 80, quantitative: 75, logical: 82 },
    shortlistedAvgScores: { coding: 95, quantitative: 90, logical: 85 },
    shortlistedHighestScores: { coding: 95, quantitative: 90, logical: 85 },
    shortlistedSkillScores: { Node: 95, Express: 90, MongoDB: 88, API: 92 },
  },
  "JOB-003": {
    totalApplicants: 34,
    shortlistedApplicants: 3,
    experience: { "0-2 years": 14, "3-5 years": 15, "5+ years": 5 },
    shortlistedExperience: { "3-5 years": 2, "5+ years": 1 },
    allAvgScores: { coding: 60, quantitative: 70, logical: 85 },
    shortlistedAvgScores: { coding: 69, quantitative: 81.6, logical: 92.6 },
    shortlistedHighestScores: { coding: 72, quantitative: 85, logical: 95 },
    shortlistedSkillScores: {
      Figma: 92.5,
      Sketch: 92.5,
      Photoshop: 85,
      AdobeXD: 92,
      Illustrator: 80,
      InVision: 88,
      UI: 92,
    },
  },
  "JOB-004": {
    totalApplicants: 45,
    shortlistedApplicants: 1,
    experience: { "0-2 years": 8, "3-5 years": 17, "5+ years": 20 },
    shortlistedExperience: { "5+ years": 1 },
    allAvgScores: { coding: 80, quantitative: 78, logical: 85 },
    shortlistedAvgScores: { coding: 98, quantitative: 95, logical: 96 },
    shortlistedHighestScores: { coding: 98, quantitative: 95, logical: 96 },
    shortlistedSkillScores: { React: 98, JavaScript: 95, Redux: 90 },
  },
  "JOB-005": {
    totalApplicants: 61,
    shortlistedApplicants: 0,
    experience: { "0-2 years": 3, "3-5 years": 25, "5+ years": 33 },
    shortlistedExperience: {},
    allAvgScores: { coding: 70, quantitative: 75, logical: 78 },
    shortlistedAvgScores: {},
    shortlistedHighestScores: {},
    shortlistedSkillScores: {},
  },
};

// --- Helper Components ---
const Card: FC<CardProps> = ({ children, className = "" }) => (
  <div className={`bg-white shadow-2xl rounded-2xl p-8 w-full ${className}`}>
    {children}
  </div>
);
const Input: FC<InputProps> = ({
  id,
  type,
  placeholder,
  value,
  onChange,
  label,
  className = "",
}) => (
  <div className={`mb-4 ${className}`}>
    <label htmlFor={id} className="block text-gray-700 text-sm font-bold mb-2">
      {label}
    </label>
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition duration-200"
    />
  </div>
);
const Button: FC<ButtonProps> = ({
  children,
  onClick,
  type = "button",
  variant = "primary",
  fullWidth = true,
  className = "",
}) => {
  const baseClasses = `font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-all duration-300 transform hover:-translate-y-0.5 hover:scale-105 ${
    fullWidth ? "w-full" : ""
  }`;
  const variantClasses = {
    primary:
      "bg-slate-800 hover:bg-slate-900 text-white shadow-md hover:shadow-lg",
    secondary:
      "bg-gray-200 hover:bg-gray-300 text-gray-800 border border-gray-300",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-md hover:shadow-lg",
    success:
      "bg-green-500 hover:bg-green-600 text-white shadow-md hover:shadow-lg",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    >
      {children}
    </button>
  );
};
const ProgressBar: FC<ProgressBarProps> = ({
  value,
  color = "bg-slate-500",
}) => (
  <div className="w-full bg-gray-200 rounded-full h-2.5">
    <div
      className={`${color} h-2.5 rounded-full`}
      style={{ width: `${value}%` }}
    ></div>
  </div>
);
const TextArea: FC<TextAreaProps> = ({
  id,
  placeholder,
  value,
  onChange,
  label,
  rows = 4,
}) => (
  <div className="mb-4">
    <label htmlFor={id} className="block text-gray-700 text-sm font-bold mb-2">
      {label}
    </label>
    <textarea
      id={id}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rows={rows}
      className="w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition duration-200"
    ></textarea>
  </div>
);

// --- Page Components ---
interface AuthPageProps {
  onNavigate: (page: string) => void;
}
interface LoginPageProps extends AuthPageProps {
  onLogin: () => void;
}

const LoginPage: FC<LoginPageProps> = ({ onLogin, onNavigate }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (email && password && companyName) {
      console.log("Logging in with:", email, "for company:", companyName);
      onLogin();
    } else {
      alert("Please fill in all fields.");
    }
  };
  return (
    <Card className="max-w-md">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
        Welcome Back!
      </h2>
      <p className="text-center text-gray-500 mb-8">Sign in to continue</p>
      <form onSubmit={handleLogin}>
        <Input
          id="company-name"
          type="text"
          label="Company Name"
          placeholder="e.g., Acme Corp"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
        />
        <Input
          id="email"
          type="email"
          label="Email Address"
          placeholder="hr@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          id="password"
          type="password"
          label="Password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="mt-6">
          <Button type="submit">Login</Button>
        </div>
      </form>
      <p className="text-center text-sm text-gray-600 mt-6">
        Don't have an account?{" "}
        <button
          onClick={() => onNavigate("register")}
          className="font-bold text-slate-700 hover:underline"
        >
          Register here
        </button>
      </p>
    </Card>
  );
};
const RegisterPage: FC<AuthPageProps> = ({ onNavigate }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    if (name && email && password && companyName) {
      console.log("Registering:", name, email, "for company:", companyName);
      onNavigate("login");
    } else {
      alert("Please fill all fields.");
    }
  };
  return (
    <Card className="max-w-md">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
        Create Account
      </h2>
      <p className="text-center text-gray-500 mb-8">Join our platform today!</p>
      <form onSubmit={handleRegister}>
        <Input
          id="name"
          type="text"
          label="Full Name"
          placeholder="John Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          id="company-name-register"
          type="text"
          label="Company Name"
          placeholder="e.g., Acme Corp"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
        />
        <Input
          id="email-register"
          type="email"
          label="Email Address"
          placeholder="hr@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          id="password-register"
          type="password"
          label="Password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="mt-6">
          <Button type="submit">Register</Button>
        </div>
      </form>
      <p className="text-center text-sm text-gray-600 mt-6">
        Already have an account?{" "}
        <button
          onClick={() => onNavigate("login")}
          className="font-bold text-slate-700 hover:underline"
        >
          Login here
        </button>
      </p>
    </Card>
  );
};

interface DashboardPageProps extends AuthPageProps {
  onLogout: () => void;
}

const DashboardPage: FC<DashboardPageProps> = ({ onNavigate, onLogout }) => {
  return (
    <div className="w-full max-w-6xl mx-auto px-4">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">HR Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Welcome back, let's find the best talent!
          </p>
        </div>
        <Button onClick={onLogout} variant="secondary" fullWidth={false}>
          Logout
        </Button>
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        <div
          onClick={() => onNavigate("addJobFlow")}
          className="bg-white p-8 rounded-xl shadow-lg hover:shadow-2xl cursor-pointer transform hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center border border-gray-200 hover:border-slate-500"
        >
          <div className="bg-slate-100 text-slate-600 rounded-full p-4 mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            Add New Job Opening
          </h3>
          <p className="text-gray-500">
            Create and post a new job listing for candidates.
          </p>
        </div>
        <div
          onClick={() => onNavigate("existingJobs")}
          className="bg-white p-8 rounded-xl shadow-lg hover:shadow-2xl cursor-pointer transform hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center border border-gray-200 hover:border-amber-500"
        >
          <div className="bg-amber-100 text-amber-600 rounded-full p-4 mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            Check Existing Openings
          </h3>
          <p className="text-gray-500">
            View and manage all current job listings and their applicants.
          </p>
        </div>
      </div>
    </div>
  );
};

// --- NEW Multi-Step Job Creation Components ---
interface JobStepProps {
  onNext: (data: any) => void;
  onCancel: () => void;
}

// Step 1: Initial Job Details
const AddJobPage: FC<JobStepProps> = ({ onNext, onCancel }) => {
  const [jobTitle, setJobTitle] = useState("");
  const [vacancies, setVacancies] = useState("");
  const [jobDescriptionFile, setJobDescriptionFile] = useState<File | null>(
    null
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (jobTitle && vacancies && jobDescriptionFile) {
      onNext({
        baseDetails: { jobTitle, vacancies, fileName: jobDescriptionFile.name },
      });
    } else {
      alert(
        "Please fill out all fields and upload a job description document."
      );
    }
  };

  return (
    <Card className="max-w-2xl">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
        Create New Job (Step 1/5)
      </h2>
      <p className="text-center text-gray-500 mb-8">
        Start with the basic details.
      </p>
      <form onSubmit={handleSubmit}>
        <Input
          id="jobTitle"
          type="text"
          label="Job Title"
          placeholder="e.g., Senior React Developer"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
        />
        <Input
          id="vacancies"
          type="number"
          label="Number of Vacancies"
          placeholder="e.g., 5"
          value={vacancies}
          onChange={(e) => setVacancies(e.target.value)}
        />
        <div className="mb-6 mt-6">
          <label
            htmlFor="jobDescriptionFile"
            className="block text-gray-700 text-sm font-bold mb-2"
          >
            Upload Job Description
          </label>
          <input
            id="jobDescriptionFile"
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) =>
              setJobDescriptionFile(e.target.files ? e.target.files[0] : null)
            }
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
          />
          {jobDescriptionFile && (
            <p className="mt-2 text-sm text-green-600 font-medium">
              ✓ File selected: {jobDescriptionFile.name}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 mt-8">
          <Button onClick={onCancel} variant="secondary">
            Cancel
          </Button>
          <Button type="submit">Next: Customize Process</Button>
        </div>
      </form>
    </Card>
  );
};

// Step 2: Customization Info Page
const CustomizationInfoPage: FC<JobStepProps> = ({ onNext, onCancel }) => (
  <Card className="max-w-3xl">
    <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
      Customize Your Shortlisting Process
    </h2>
    <p className="text-center text-gray-500 mb-8">
      Tailor the hiring steps to find the perfect candidates.
    </p>
    <div className="text-left text-gray-700 space-y-4">
      <p>
        You can now configure the following automated steps for this job
        opening:
      </p>
      <ul className="list-disc list-inside space-y-3 pl-4">
        <li>
          <b>Resume Screening:</b> Automatically filter candidates based on
          keywords, required skills, experience, and location.
        </li>
        <li>
          <b>Online Assessment:</b> Create custom tests with different sections
          (e.g., coding, aptitude) to evaluate technical and logical skills.
        </li>
        <li>
          <b>AI-Powered Interview:</b> Set up a preliminary interview with
          predefined questions to gauge communication and problem-solving
          abilities.
        </li>
      </ul>
      <p className="font-semibold pt-4">
        Based on your selections, you will receive a curated list of top
        candidates, complete with performance analysis and downloadable reports.
      </p>
    </div>
    <div className="flex items-center justify-between gap-4 mt-10">
      <Button onClick={onCancel} variant="secondary">
        Back to Dashboard
      </Button>
      <Button onClick={() => onNext({})}>Proceed to Configuration</Button>
    </div>
  </Card>
);

// Step 3: Resume Screening Configuration
const ResumeScreeningPage: FC<JobStepProps> = ({ onNext, onCancel }) => {
  const [skills, setSkills] = useState("");
  const [location, setLocation] = useState("");
  const [keywords, setKeywords] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onNext({
      resumeScreening: {
        skills: skills.split(","),
        location,
        keywords: keywords.split(","),
      },
    });
  };

  return (
    <Card className="max-w-2xl">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
        Configure Resume Screening (Step 3/5)
      </h2>
      <p className="text-center text-gray-500 mb-8">
        Set criteria to automatically filter resumes.
      </p>
      <form onSubmit={handleSubmit}>
        <Input
          id="skills"
          type="text"
          label="Required Skills (comma-separated)"
          placeholder="React, Node.js, SQL"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
        />
        <Input
          id="location"
          type="text"
          label="Preferred Location"
          placeholder="Pune, Maharashtra"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <TextArea
          id="keywords"
          label="Keywords to Match (comma-separated)"
          placeholder="RESTful APIs, Agile, CI/CD"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
        />
        <div className="flex items-center justify-between gap-4 mt-8">
          <Button onClick={onCancel} variant="secondary">
            Cancel
          </Button>
          <Button type="submit">Next: Online Assessment</Button>
        </div>
      </form>
    </Card>
  );
};

// Step 4: Online Assessment Configuration
interface SkippableJobStepProps extends JobStepProps {
  onSkip: () => void;
}

const OnlineAssessmentPage: FC<SkippableJobStepProps> = ({
  onNext,
  onSkip,
  onCancel,
}) => {
  const [sections, setSections] = useState([
    { name: "Logical Reasoning", numQuestions: 10 },
  ]);

  const handleSectionChange = (
    index: number,
    field: string,
    value: string | number
  ) => {
    const newSections = [...sections];
    newSections[index] = { ...newSections[index], [field]: value };
    setSections(newSections);
  };

  const addSection = () =>
    setSections([...sections, { name: "", numQuestions: 5 }]);
  const removeSection = (index: number) =>
    setSections(sections.filter((_, i) => i !== index));

  return (
    <Card className="max-w-3xl">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
        Setup Online Assessment (Step 4/5)
      </h2>
      <p className="text-center text-gray-500 mb-8">
        Define test sections or skip this step.
      </p>
      {sections.map((section, index) => (
        <div
          key={index}
          className="flex items-center gap-4 mb-4 p-4 bg-gray-50 rounded-lg"
        >
          <Input
            id={`section-name-${index}`}
            label={`Section ${index + 1} Name`}
            value={section.name}
            type="text"
            placeholder="e.g. Coding"
            onChange={(e) => handleSectionChange(index, "name", e.target.value)}
            className="flex-grow mb-0"
          />
          <Input
            id={`section-questions-${index}`}
            label="# Questions"
            type="number"
            placeholder="10"
            value={section.numQuestions}
            onChange={(e) =>
              handleSectionChange(
                index,
                "numQuestions",
                parseInt(e.target.value, 10) || 0
              )
            }
            className="w-32 mb-0"
          />
          <button
            onClick={() => removeSection(index)}
            className="text-red-500 hover:text-red-700 font-bold mt-6"
          >
            ✖
          </button>
        </div>
      ))}
      <Button
        onClick={addSection}
        variant="secondary"
        fullWidth={false}
        className="mb-8"
      >
        Add Section
      </Button>
      <div className="flex items-center justify-between gap-4 mt-8">
        <Button onClick={onCancel} variant="secondary">
          Cancel
        </Button>
        <Button onClick={onSkip} variant="secondary">
          Skip Step
        </Button>
        <Button
          onClick={() => onNext({ assessment: { skipped: false, sections } })}
        >
          Next: AI Interview
        </Button>
      </div>
    </Card>
  );
};

// Step 5: AI Interview Configuration
interface FinishableJobStepProps {
  onFinish: (data: any) => void;
  onSkip: () => void;
  onCancel: () => void;
}

const AIInterviewPage: FC<FinishableJobStepProps> = ({
  onFinish,
  onSkip,
  onCancel,
}) => {
  const [questions, setQuestions] = useState([
    "Tell me about a challenging project you worked on.",
  ]);

  const handleQuestionChange = (index: number, value: string) => {
    const newQuestions = [...questions];
    newQuestions[index] = value;
    setQuestions(newQuestions);
  };

  const addQuestion = () => setQuestions([...questions, ""]);
  const removeQuestion = (index: number) =>
    setQuestions(questions.filter((_, i) => i !== index));

  return (
    <Card className="max-w-3xl">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
        Setup AI Interview (Step 5/5)
      </h2>
      <p className="text-center text-gray-500 mb-8">
        Add questions for the automated interview or skip.
      </p>
      {questions.map((q, index) => (
        <div key={index} className="flex items-center gap-4 mb-4">
          <TextArea
            id={`question-${index}`}
            label={`Question ${index + 1}`}
            value={q}
            placeholder="Enter interview question"
            onChange={(e) => handleQuestionChange(index, e.target.value)}
            rows={2}
          />
          <button
            onClick={() => removeQuestion(index)}
            className="text-red-500 hover:text-red-700 font-bold mt-6"
          >
            ✖
          </button>
        </div>
      ))}
      <Button
        onClick={addQuestion}
        variant="secondary"
        fullWidth={false}
        className="mb-8"
      >
        Add Question
      </Button>
      <div className="flex items-center justify-between gap-4 mt-8">
        <Button onClick={onCancel} variant="secondary">
          Cancel
        </Button>
        <Button onClick={onSkip} variant="secondary">
          Skip & Finish
        </Button>
        <Button
          onClick={() =>
            onFinish({ aiInterview: { skipped: false, questions } })
          }
          variant="success"
        >
          Finish Job Creation
        </Button>
      </div>
    </Card>
  );
};

// --- Existing Job/Candidate View Components ---
interface CandidateDetailPageProps {
  candidate: Applicant;
  onBack: () => void;
  onRecommend: () => void;
  onReject: () => void;
}

const CandidateDetailPage: FC<CandidateDetailPageProps> = ({
  candidate,
  onBack,
  onRecommend,
  onReject,
}) => {
  if (!candidate) return null;
  const getScoreColor = (score: number) => {
    if (score >= 85) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };
  return (
    <div className="w-full max-w-4xl mx-auto px-4 space-y-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-600 font-semibold mb-2 hover:text-slate-800 transition"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
        Back to Applicant List
      </button>
      <div className="bg-white p-6 rounded-2xl shadow-lg border flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            {candidate.name}{" "}
            {candidate.isRecommended && <span title="Recommended">⭐</span>}
          </h2>
          <p className="text-gray-500 mt-1">
            Email: {candidate.email} | Phone: {candidate.phone}
          </p>
        </div>
        <div className="flex gap-4">
          <Button
            onClick={onRecommend}
            variant="success"
            fullWidth={false}
            className="px-6"
          >
            Recommend
          </Button>
          <Button
            onClick={onReject}
            variant="danger"
            fullWidth={false}
            className="px-6"
          >
            Reject
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-lg border">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Test Performance 📊
          </h3>
          <ul className="space-y-5">
            {Object.entries(candidate.testScores).map(([section, score]) => (
              <li key={section}>
                <div className="flex justify-between items-center mb-1">
                  <span className="capitalize font-semibold text-gray-700">
                    {section}
                  </span>
                  <span
                    className={`font-bold text-sm ${getScoreColor(
                      score
                    ).replace("bg-", "text-")}`}
                  >
                    {score}%
                  </span>
                </div>
                <ProgressBar value={score} color={getScoreColor(score)} />
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-lg border">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Skills Dashboard 🚀
          </h3>
          <ul className="space-y-5">
            {Object.entries(candidate.skills).map(([skill, proficiency]) => (
              <li key={skill}>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-gray-700">{skill}</span>
                  <span className="font-bold text-sm text-slate-600">
                    {proficiency}%
                  </span>
                </div>
                <ProgressBar value={proficiency} color="bg-slate-500" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

interface JobAnalysisViewProps {
  job: Job;
  onBack: () => void;
}
const JobAnalysisView: FC<JobAnalysisViewProps> = ({ job, onBack }) => {
  const analysis = mockAnalysisData[job.id as keyof typeof mockAnalysisData];
  const hasData = analysis && Object.keys(analysis).length > 0;
  if (!hasData)
    return (
      <div className="w-full max-w-4xl mx-auto px-4 text-center py-12">
        <h2 className="text-3xl font-bold text-gray-800">
          No Analysis Data Available
        </h2>
        <p className="text-gray-500 mt-2">
          Analysis for this job ID is not yet available.
        </p>
        <Button onClick={onBack} variant="secondary" className="mt-8">
          Back
        </Button>
      </div>
    );
  const StatCard: FC<{ label: string; value: number; icon: string }> = ({
    label,
    value,
    icon,
  }) => (
    <div className="bg-white p-6 rounded-2xl shadow-lg border flex-1">
      <div className="flex items-center gap-4">
        <div className="text-3xl">{icon}</div>
        <div>
          <p className="text-4xl font-bold text-slate-800">{value}</p>
          <p className="text-gray-500 font-medium">{label}</p>
        </div>
      </div>
    </div>
  );
  return (
    <div className="w-full max-w-5xl mx-auto px-4 space-y-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-600 font-semibold hover:text-slate-800 transition"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
        Back to Applicant List
      </button>
      <div>
        <h2 className="text-3xl font-bold text-gray-800">
          Overall Analysis for {job.title}
        </h2>
        <p className="text-gray-500">Job ID: {job.id}</p>
      </div>
      <div className="flex flex-col md:flex-row gap-8">
        <StatCard
          label="Total Applicants"
          value={analysis.totalApplicants}
          icon="👥"
        />
        <StatCard
          label="Shortlisted Candidates"
          value={analysis.shortlistedApplicants}
          icon="✅"
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-lg border">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Test Scores Analysis 🎯
          </h3>
          <div className="space-y-4">
            <div>
              <p className="font-semibold text-gray-700 mb-2">
                All Candidates (Average)
              </p>
              <div className="flex justify-around bg-slate-50 p-3 rounded-lg">
                {Object.entries(analysis.allAvgScores).map(
                  ([section, score]) => (
                    <div key={section} className="text-center">
                      <p className="font-bold text-slate-800 text-lg">
                        {score}%
                      </p>
                      <p className="text-sm capitalize text-gray-500">
                        {section}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
            <div>
              <p className="font-semibold text-gray-700 mb-2">
                Shortlisted Candidates
              </p>
              <ul className="space-y-2 text-gray-600">
                {Object.entries(analysis.shortlistedAvgScores).map(
                  ([section, score]) => (
                    <li
                      key={section}
                      className="flex justify-between p-2 rounded-md hover:bg-slate-50"
                    >
                      <span className="capitalize font-medium">{section}</span>
                      <div className="font-semibold">
                        Avg:{" "}
                        <span className="text-green-600">
                          {(score as number).toFixed(1)}%
                        </span>{" "}
                        | High:{" "}
                        <span className="text-blue-600">
                          {
                            analysis.shortlistedHighestScores[
                              section as keyof typeof analysis.shortlistedHighestScores
                            ]
                          }
                          %
                        </span>
                      </div>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-lg border">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Top Skills of Shortlisted Candidates 💡
          </h3>
          <ul className="space-y-4">
            {Object.entries(analysis.shortlistedSkillScores)
              .sort(([, a], [, b]) => (b as number) - (a as number))
              .slice(0, 5)
              .map(([skill, score]) => (
                <li key={skill}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-gray-700">{skill}</span>
                    <span className="font-bold text-sm text-slate-600">
                      {(score as number).toFixed(1)}% Avg
                    </span>
                  </div>
                  <ProgressBar value={score as number} color="bg-amber-500" />
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

const ExistingJobsPage: FC<AuthPageProps> = ({ onNavigate }) => {
  const [filter, setFilter] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Applicant | null>(
    null
  );
  const [view, setView] = useState("jobList");
  const [applicantsData, setApplicantsData] = useState(mockApplicants);
  const displayedJobs = useMemo(() => {
    const filtered = mockJobs.filter(
      (job) =>
        job.title.toLowerCase().includes(filter.toLowerCase()) ||
        job.id.toLowerCase().includes(filter.toLowerCase())
    );
    return filtered.sort((a, b) => {
      const dateA = new Date(a.datePosted);
      const dateB = new Date(b.datePosted);
      return sortBy === "latest"
        ? dateB.getTime() - dateA.getTime()
        : dateA.getTime() - dateB.getTime();
    });
  }, [filter, sortBy]);
  const handleDownload = () => {
    if (!selectedJob) return;
    const jobApplicants = applicantsData[selectedJob.id] || [];
    const content = jobApplicants
      .map(
        (applicant) =>
          `${applicant.name}, ${applicant.email}, ${applicant.phone}, ${
            applicant.isRecommended ? "Recommended" : ""
          }`
      )
      .join("\n");
    const element = document.createElement("a");
    const file = new Blob([content], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `${selectedJob.id}_applicants.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };
  const handleRecommend = () => {
    if (!selectedJob || !selectedCandidate) return;
    const newApplicants = { ...applicantsData };
    newApplicants[selectedJob.id] = newApplicants[selectedJob.id].map(
      (applicant) =>
        applicant.email === selectedCandidate.email
          ? { ...applicant, isRecommended: true, isRejected: false }
          : applicant
    );
    setApplicantsData(newApplicants);
    setSelectedCandidate(
      newApplicants[selectedJob.id].find(
        (a) => a.email === selectedCandidate.email
      ) || null
    );
  };
  const handleReject = () => {
    if (!selectedJob || !selectedCandidate) return;
    const newApplicants = { ...applicantsData };
    newApplicants[selectedJob.id] = newApplicants[selectedJob.id].filter(
      (applicant) => applicant.email !== selectedCandidate.email
    );
    setApplicantsData(newApplicants);
    setSelectedCandidate(null);
    setView("applicants");
  };
  const applicantsForSelectedJob = useMemo(() => {
    if (!selectedJob) return [];
    return (applicantsData[selectedJob.id] || []).filter(
      (app) => !app.isRejected
    );
  }, [selectedJob, applicantsData]);
  if (view === "candidateDetail" && selectedCandidate) {
    return (
      <CandidateDetailPage
        candidate={selectedCandidate}
        onBack={() => setView("applicants")}
        onRecommend={handleRecommend}
        onReject={handleReject}
      />
    );
  }
  if (view === "analysis" && selectedJob) {
    return (
      <JobAnalysisView job={selectedJob} onBack={() => setView("applicants")} />
    );
  }
  if (view === "applicants" && selectedJob) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4">
        <button
          onClick={() => {
            setSelectedJob(null);
            setView("jobList");
          }}
          className="flex items-center gap-2 text-slate-600 font-semibold mb-6 hover:text-slate-800 transition"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
          Back to Job List
        </button>
        <h2 className="text-3xl font-bold text-gray-800">
          Applicants for {selectedJob.title}
        </h2>
        <p className="text-gray-500 mb-6">Job ID: {selectedJob.id}</p>
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <Button
            onClick={handleDownload}
            variant="secondary"
            fullWidth={false}
          >
            Download Shortlist
          </Button>
          <Button
            onClick={() => setView("analysis")}
            variant="secondary"
            fullWidth={false}
          >
            See Overall Analysis
          </Button>
        </div>
        {applicantsForSelectedJob.length > 0 ? (
          <div className="space-y-4">
            {applicantsForSelectedJob.map((applicant) => (
              <div
                key={applicant.email}
                onClick={() => {
                  setSelectedCandidate(applicant);
                  setView("candidateDetail");
                }}
                className="bg-white p-4 rounded-lg shadow border border-gray-200 cursor-pointer hover:bg-slate-50 transition-colors"
              >
                <h3 className="font-bold text-lg text-slate-800">
                  {applicant.name} {applicant.isRecommended && "⭐"}
                </h3>
                <p className="text-gray-600">{applicant.email}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <h3 className="text-xl font-semibold text-gray-700">
              No Shortlisted Applicants
            </h3>
            <p className="text-gray-500 mt-2">
              There are currently no shortlisted applicants for this position.
            </p>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="w-full max-w-5xl mx-auto px-4">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Existing Job Openings
          </h1>
          <p className="text-gray-500 mt-1">
            Filter, sort, and view applicants for current jobs.
          </p>
        </div>
        <Button
          onClick={() => onNavigate("dashboard")}
          variant="secondary"
          fullWidth={false}
        >
          Back to Dashboard
        </Button>
      </header>
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Filter by Job ID or Title..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full sm:w-auto px-4 py-2 border rounded-lg text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-slate-500"
        >
          <option value="latest">Sort by Latest</option>
          <option value="oldest">Sort by Oldest</option>
        </select>
      </div>
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full leading-normal">
          <thead>
            <tr>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Job ID
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Job Title
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Date Posted
              </th>
            </tr>
          </thead>
          <tbody>
            {displayedJobs.map((job) => (
              <tr
                key={job.id}
                onClick={() => {
                  setSelectedJob(job);
                  setView("applicants");
                }}
                className="hover:bg-slate-100 cursor-pointer transition"
              >
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <p className="text-gray-900 whitespace-no-wrap font-semibold">
                    {job.id}
                  </p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <p className="text-gray-900 whitespace-no-wrap">
                    {job.title}
                  </p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <p className="text-gray-600 whitespace-no-wrap">
                    {job.datePosted}
                  </p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {displayedJobs.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg mt-6">
          <h3 className="text-xl font-semibold text-gray-700">
            No Matching Jobs Found
          </h3>
          <p className="text-gray-500 mt-2">
            Try adjusting your filter or sort criteria.
          </p>
        </div>
      )}
    </div>
  );
};

// --- Main App Component (Handles routing and job creation flow) ---
export default function HRDashboardPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState("login");
  const [jobCreationStep, setJobCreationStep] = useState(0);
  const [newJobData, setNewJobData] = useState({});

  const handleNavigation = (page: string) => {
    if (page === "addJobFlow") {
      setJobCreationStep(1);
      setNewJobData({});
    }
    setCurrentPage(page);
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
    setCurrentPage("dashboard");
  };
  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentPage("login");
  };

  const resetJobFlow = () => {
    setJobCreationStep(0);
    setCurrentPage("dashboard");
  };

  const handleNextJobStep = (currentStepData: any) => {
    setNewJobData((prev) => ({ ...prev, ...currentStepData }));
    setJobCreationStep((prev) => prev + 1);
  };

  const handleSkipAndProceed = (skippedStepData: any) => {
    setNewJobData((prev) => ({ ...prev, ...skippedStepData }));
    setJobCreationStep((prev) => prev + 1);
  };

  const handleFinishJobCreation = (finalStepData: any) => {
    const finalData = { ...newJobData, ...finalStepData };
    console.log(
      "SUCCESS! Final Job Data Submitted:",
      JSON.stringify(finalData, null, 2)
    );
    alert("Job has been successfully created with your custom steps!");
    resetJobFlow();
  };

  const renderPage = () => {
    if (!isLoggedIn) {
      switch (currentPage) {
        case "register":
          return <RegisterPage onNavigate={handleNavigation} />;
        case "login":
        default:
          return (
            <LoginPage onLogin={handleLogin} onNavigate={handleNavigation} />
          );
      }
    }

    // Logged-in state
    switch (currentPage) {
      case "addJobFlow":
        switch (jobCreationStep) {
          case 1:
            return (
              <AddJobPage onNext={handleNextJobStep} onCancel={resetJobFlow} />
            );
          case 2:
            return (
              <CustomizationInfoPage
                onNext={handleNextJobStep}
                onCancel={resetJobFlow}
              />
            );
          case 3:
            return (
              <ResumeScreeningPage
                onNext={handleNextJobStep}
                onCancel={resetJobFlow}
              />
            );
          case 4:
            return (
              <OnlineAssessmentPage
                onNext={handleNextJobStep}
                onSkip={() =>
                  handleSkipAndProceed({ assessment: { skipped: true } })
                }
                onCancel={resetJobFlow}
              />
            );
          case 5:
            return (
              <AIInterviewPage
                onFinish={handleFinishJobCreation}
                onSkip={() =>
                  handleFinishJobCreation({ aiInterview: { skipped: true } })
                }
                onCancel={resetJobFlow}
              />
            );
          default:
            resetJobFlow();
            return null;
        }
      case "existingJobs":
        return <ExistingJobsPage onNavigate={handleNavigation} />;
      case "dashboard":
      default:
        return (
          <DashboardPage
            onNavigate={handleNavigation}
            onLogout={handleLogout}
          />
        );
    }
  };

  const mainClasses = `bg-gray-100 min-h-screen p-4 font-sans ${
    isLoggedIn ? "py-8" : "flex items-center justify-center"
  }`;

  return (
    <main className={mainClasses}>
      {/* Added a wrapper for job creation flow to center it like the login page */}
      {currentPage === "addJobFlow" ? (
        <div className="w-full flex items-center justify-center">
          {renderPage()}
        </div>
      ) : (
        renderPage()
      )}
    </main>
  );
}
