# Study Brain 🧠

An AI-powered quiz generation and course management application built with Next.js and Google Vertex AI. (Built on antigravity, outside of my technical scope)

## Features

- 📚 **Course Import** - Upload PDF, PPTX, or DOCX files and automatically structure them into readable courses
- 🧪 **AI Quiz Generation** - Generate quizzes at 3 difficulty levels (Introductory, Knowledge Check, Test)
- 📁 **Library Organization** - Organize courses into folders/topics
- 🔗 **Source Links** - Deep links from quiz questions back to the relevant course material
- ✏️ **Content Editing** - Edit course content in-place

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **AI**: Google Vertex AI (Gemini 2.5 Flash)
- **Styling**: Tailwind CSS 4
- **UI Icons**: Lucide React

## Prerequisites

- Node.js 18+
- Google Cloud account with Vertex AI API enabled
- Service account JSON key file

## Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd study-brain
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Copy the example env file:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and set your service account path:
   ```
   GOOGLE_SERVICE_ACCOUNT_PATH=/path/to/your/service-account.json
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Google Cloud Setup

1. Create a project in [Google Cloud Console](https://console.cloud.google.com)
2. Enable the **Vertex AI API**
3. Create a **Service Account** with Vertex AI User role
4. Download the JSON key file
5. Set the path in your `.env.local`

## Project Structure

```
study-brain/
├── app/                  # Next.js App Router pages & API routes
│   ├── api/              # Backend API endpoints
│   │   ├── courses/      # Course CRUD operations
│   │   ├── quiz/         # Quiz generation
│   │   ├── quizzes/      # Quiz CRUD operations
│   │   ├── topics/       # Topic/folder operations
│   │   └── upload/       # File upload & processing
│   ├── courses/[id]/     # Course reader page
│   └── quizzes/[id]/     # Quiz taking page
├── components/           # React components
│   ├── courses/          # Course-related components
│   ├── library/          # Library UI components
│   └── content/          # Content rendering
├── lib/                  # Utilities & configuration
│   ├── ai/               # AI prompts
│   └── db.ts             # JSON file-based storage
├── types/                # TypeScript type definitions
└── data/                 # Local JSON data storage (gitignored)
```

## License

MIT
