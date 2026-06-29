import TopNav from '../components/layout/TopNav';
import DataCleanerPanel from '../components/cleaner/DataCleanerPanel';

export default function DataCleanerPage() {
  return (
    <>
      <TopNav pageName="Data Cleaner" />
      <main className="flex-1 p-6 max-w-4xl mx-auto w-full animate-fade-in overflow-y-auto min-h-0">
        <DataCleanerPanel />
      </main>
    </>
  );
}
