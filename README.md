# Social Media Manager (SMM)

A comprehensive social media management platform built with Next.js, React, and TypeScript. Streamline your social media workflow with features for content planning, team collaboration, and multi-platform posting.

## Features

### 📱 Core Functionality
- **Multi-Platform Support** - Manage posts across different social media platforms
- **Content Calendar** - Visual calendar view for content scheduling
- **Kanban Board** - Organize posts and tasks with drag-and-drop interface
- **Approval Queue** - Review and approve content before publishing
- **Post Management** - Create, edit, and manage social media posts
- **Comments Section** - Monitor and respond to comments

### 👥 Team Collaboration
- **Role-Based Access Control** - Admin and Approver dashboards
- **User Management** - Manage team members and their permissions
- **Invitation System** - Invite new users to the platform
- **Admin Quick Login** - Fast access for administrators

### 🧠 Creative Tools
- **Brainstorm Tool** - Generate content ideas with AI assistance
- **Suggestion Cards** - Get content suggestions for posts
- **Save to Post Dialog** - Quick save brainstorm ideas to posts

### 📅 Advanced Scheduling
- **Enhanced Calendar** - Multiple calendar views (Month, Week, Day)
- **Calendar Events** - Schedule and manage content publication
- **Flexible Scheduling** - Set specific publish times for content

### 🔐 Security & Authentication
- **User Authentication** - Secure login and signup
- **Role-Based Permissions** - Different access levels for different roles
- **Session Management** - Secure user sessions

## Tech Stack

- **Frontend Framework**: Next.js 14+
- **Language**: TypeScript
- **UI Library**: React
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **AI Integration**: Google Gemini API
- **State Management**: React Hooks

## Project Structure

```
├── app/                    # Next.js app directory
├── components/             # Reusable React components
│   ├── admin/             # Admin-specific components
│   ├── auth/              # Authentication components
│   ├── brainstorm/        # Brainstorm tool components
│   ├── calendar/          # Calendar components
│   ├── figma/             # Figma integration
│   └── ui/                # UI component library
├── lib/                   # Utility functions and helpers
├── styles/                # Global styles
├── types/                 # TypeScript type definitions
└── public/                # Static assets
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager
- Google Gemini API key (optional, for AI features)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/j-nyambi/Social-Media-Manager-SMM-.git
cd Social-Media-Manager-SMM-
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
Create a `.env.local` file in the root directory:
```
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

4. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## Usage

### Authentication
- Users can sign up or login through the authentication page
- Admins can use quick login for faster access

### Creating Posts
1. Navigate to the Posts View
2. Click "Create New Post"
3. Fill in post content and select platforms
4. Schedule publication date and time
5. Submit for approval (if required)

### Content Calendar
- View all scheduled posts across platforms
- Drag and drop to reschedule posts
- Click on events to view post details

### Brainstorm Tool
- Use the brainstorm feature to generate content ideas
- Rate and save suggestions as new posts
- Collaborate with team members on ideas

### Team Management
- Admin dashboard for managing users
- Invite team members with specific roles
- Manage permissions and access levels

## Key Components

| Component | Purpose |
|-----------|---------|
| `DashboardAdmin` | Admin control panel |
| `DashboardApprover` | Content approval dashboard |
| `ContentCalendar` | Visual content schedule |
| `KanbanBoard` | Task management board |
| `PostCreationDialog` | Create new posts |
| `ApprovalQueue` | Review pending posts |
| `BrainstormTool` | AI-powered idea generation |
| `UserManagement` | Team member management |

## API Integration

### Gemini API
The platform integrates with Google Gemini API for:
- Content suggestion generation
- Brainstorm idea creation
- Caption optimization

Configure your API key in `.env.local` to enable these features.

## Development

### Build for production
```bash
npm run build
npm start
```

### Run tests
```bash
npm test
```

### Lint code
```bash
npm run lint
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Run tests

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@socialmediamanager.com or open an issue on GitHub.

## Roadmap

- [ ] Instagram integration
- [ ] TikTok integration
- [ ] Analytics dashboard
- [ ] Video content support
- [ ] Hashtag suggestions
- [ ] Best posting time recommendations
- [ ] Team collaboration tools
- [ ] Mobile app

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide Icons](https://lucide.dev/)
- Styling with [Tailwind CSS](https://tailwindcss.com/)

---

**Created with ❤️ for social media managers**
