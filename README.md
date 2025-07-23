# Git Commit Analyzer

A modern web application that analyzes GitHub and GitLab repositories to visualize commit statistics and discover who contributes the most to your projects.

## Features

- 🎨 **Modern Dark Theme**: Professional, responsive design with a beautiful dark theme
- 📊 **Interactive Charts**: Bar charts and doughnut charts showing commit distribution
- 🔍 **Repository Analysis**: Supports both GitHub and GitLab public repositories
- 📈 **Detailed Statistics**: Shows total commits, contributors, and top contributor
- 🚀 **Fast Performance**: Built with Next.js and optimized for speed
- 📱 **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- ⚡ **Real-time Analysis**: Fetches and processes commit data in real-time

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Chart.js with react-chartjs-2
- **Icons**: Lucide React + Custom GitHub/GitLab logos
- **API**: Next.js API Routes
- **HTTP Client**: Axios
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Add your GitHub and GitLab logos to the `public` folder:
   - `public/github-icon.png` (GitHub logo)
   - `public/gitlab-icon.svg` (GitLab logo)

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## Usage

1. **Enter Repository URL**: Paste a GitHub or GitLab repository URL
   - Example: `https://github.com/facebook/react`
   - Example: `https://gitlab.com/gitlab-org/gitlab`

2. **Analyze**: Click the "Analyze Repository" button

3. **View Results**: See interactive charts and detailed statistics

## Deployment on Vercel

This app is optimized for Vercel deployment with included `vercel.json` configuration.

## API Endpoints

### POST /api/analyze

Analyzes a repository and returns commit statistics.

## Features in Detail

### Error Handling
- Invalid repository URLs
- Private repositories
- API rate limits
- Network timeouts
- Repository not found

### Performance Optimizations
- Request timeouts (30 seconds)
- Pagination limits (max 1000 commits)
- Efficient data processing
- Responsive loading states
