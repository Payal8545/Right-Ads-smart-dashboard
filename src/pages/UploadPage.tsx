import TopNav from '../components/layout/TopNav';
import UploadZone from '../components/upload/UploadZone';

export default function UploadPage() {
  return (
    <>
      <TopNav pageName="Upload Data" />
      <main className="flex-1 p-6 max-w-4xl mx-auto w-full animate-fade-in overflow-y-auto min-h-0">
        <UploadZone />
      </main>
    </>
  );
}
