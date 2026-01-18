import { commonStyles } from '@/app/styles/common';

export function PDFViewer({ id }: { id: string }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  return (
    <iframe
      key={`pdf-${id}`}
      src={`${apiUrl}/resolutions/${id}.pdf`}
      className={commonStyles.iframe}
      title="PDF Viewer"
      allow="fullscreen"
      style={{ display: 'block' }}
    />
  );
}
