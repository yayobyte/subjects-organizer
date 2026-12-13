import { SubjectProvider, useSubjects } from './contexts/SubjectContext';
import { ConfigProvider, useConfig } from './contexts/ConfigContext';
import { Layout } from './components/Layout';
import { SemesterListView } from './components/SemesterListView';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Auth } from './components/Auth';

function LoadingScreen({ message }: { message: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-page p-4">
      <div className="plate-raised w-64 rounded-sm overflow-hidden">
        <div className="label-bar label-ui">Please wait</div>
        <div className="p-4">
          <div className="inset h-3 rounded-xs overflow-hidden">
            <div className="h-full w-1/3 bg-accent animate-[loading-bar_1.1s_ease-in-out_infinite]" />
          </div>
          <p className="mt-3 text-xs text-fg-soft">{message}</p>
        </div>
      </div>
    </div>
  );
}

function CurriculumTracker() {
  const { isLoading: isLoadingSubjects } = useSubjects();
  const { isLoading: isLoadingConfig } = useConfig();

  if (isLoadingSubjects || isLoadingConfig) {
    return <LoadingScreen message="Loading curriculum data..." />;
  }

  return (
    <Layout>
      <SemesterListView />
    </Layout>
  );
}

function AppContent() {
  const { user, isLoading: isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return <LoadingScreen message="Loading..." />;
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <ConfigProvider>
      <SubjectProvider>
        <CurriculumTracker />
      </SubjectProvider>
    </ConfigProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
