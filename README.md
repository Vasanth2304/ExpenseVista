# ExpenseVista 💰# React + TypeScript + Vite



A comprehensive React web application for personal finance management with Firebase integration. Track your daily expenses and income with an intuitive interface, backed by secure Firebase authentication and real-time data synchronization.This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.



## ✨ FeaturesCurrently, two official plugins are available:



- 🔐 **Secure Authentication** - Firebase Authentication with email/password- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh

- 💸 **Transaction Management** - Add, edit, delete income and expense transactions- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

- 📊 **Advanced Analytics** - Interactive charts and financial insights

- 🏷️ **Smart Categories** - Pre-defined categories with icons and colors## React Compiler

- 📱 **Responsive Design** - Works seamlessly on desktop and mobile

- ⚡ **Real-time Sync** - Live updates across all devicesThe React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

- 🔍 **Advanced Filtering** - Filter by date, category, type, and search

- 📈 **Visual Charts** - Income vs expenses trends, category breakdowns## Expanding the ESLint configuration

- 🎯 **Dashboard Overview** - Quick financial summary and recent transactions

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

## 🚀 Quick Start

```js

### Prerequisitesexport default defineConfig([

  globalIgnores(['dist']),

- Node.js (v16 or higher)  {

- npm or yarn    files: ['**/*.{ts,tsx}'],

- Firebase account    extends: [

      // Other configs...

### Installation

      // Remove tseslint.configs.recommended and replace with this

1. **Clone the repository**      tseslint.configs.recommendedTypeChecked,

   ```bash      // Alternatively, use this for stricter rules

   git clone <your-repo-url>      tseslint.configs.strictTypeChecked,

   cd ExpenseVista      // Optionally, add this for stylistic rules

   ```      tseslint.configs.stylisticTypeChecked,



2. **Install dependencies**      // Other configs...

   ```bash    ],

   npm install    languageOptions: {

   ```      parserOptions: {

        project: ['./tsconfig.node.json', './tsconfig.app.json'],

3. **Configure Firebase**        tsconfigRootDir: import.meta.dirname,

         },

   Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)      // other options...

       },

   Update `src/config/firebase.ts` with your Firebase configuration:  },

   ```typescript])

   const firebaseConfig = {```

     apiKey: "your-api-key",

     authDomain: "your-project-id.firebaseapp.com",You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

     projectId: "your-project-id",

     storageBucket: "your-project-id.appspot.com",```js

     messagingSenderId: "your-sender-id",// eslint.config.js

     appId: "your-app-id"import reactX from 'eslint-plugin-react-x'

   };import reactDom from 'eslint-plugin-react-dom'

   ```

export default defineConfig([

4. **Set up Firestore Security Rules**  globalIgnores(['dist']),

   ```javascript  {

   rules_version = '2';    files: ['**/*.{ts,tsx}'],

   service cloud.firestore {    extends: [

     match /databases/{database}/documents {      // Other configs...

       match /transactions/{document} {      // Enable lint rules for React

         allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;      reactX.configs['recommended-typescript'],

         allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;      // Enable lint rules for React DOM

       }      reactDom.configs.recommended,

     }    ],

   }    languageOptions: {

   ```      parserOptions: {

        project: ['./tsconfig.node.json', './tsconfig.app.json'],

5. **Start the development server**        tsconfigRootDir: import.meta.dirname,

   ```bash      },

   npm run dev      // other options...

   ```    },

  },

6. **Open your browser**])

   Navigate to `http://localhost:5173````


## 🏗️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Backend**: Firebase (Authentication, Firestore)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **Date Utilities**: date-fns
- **Build Tool**: Vite
- **Routing**: React Router DOM

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── AuthForm.tsx     # Login/signup form
│   ├── Dashboard.tsx    # Dashboard overview
│   ├── Navigation.tsx   # Sidebar navigation
│   ├── TransactionForm.tsx # Add/edit transaction modal
│   ├── TransactionsList.tsx # Transaction list with filters
│   └── Analytics.tsx    # Charts and analytics
├── contexts/            # React contexts
│   └── AuthContext.tsx  # Authentication context
├── hooks/               # Custom React hooks
│   └── useAuth.ts       # Authentication hook
├── services/            # API services
│   └── transactionService.ts # Firestore operations
├── config/              # Configuration files
│   ├── firebase.ts      # Firebase configuration
│   └── categories.ts    # Default categories
├── utils/               # Utility functions
│   └── calculations.ts  # Financial calculations
├── types/               # TypeScript type definitions
│   └── index.ts         # App-wide types
└── App.tsx             # Main application component
```

## 🎨 Categories

ExpenseVista comes with pre-defined categories:

**Expense Categories:**
- Food & Dining 🍽️
- Transportation 🚗
- Shopping 🛍️
- Entertainment 🎬
- Bills & Utilities 📄
- Healthcare 🏥
- And more...

**Income Categories:**
- Salary 💰
- Freelance 💻
- Investment Returns 📈
- Business Income 🏢
- And more...

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Environment Variables

Create a `.env` file in the root directory:
```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## 🚢 Deployment

### Firebase Hosting

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize: `firebase init hosting`
4. Build: `npm run build`
5. Deploy: `firebase deploy`

### Vercel

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Firebase for backend services
- Tailwind CSS for styling
- Recharts for data visualization
- Lucide React for beautiful icons

---

**ExpenseVista** - Take control of your finances with style! 💪✨