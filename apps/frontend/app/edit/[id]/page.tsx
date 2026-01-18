import DocumentEditor from '@/app/components/editor/DocumentEditor';
import ClientDocumentWrapper from '@/app/components/editor/ClientDocumentWrapper';

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ClientDocumentWrapper id={id}>
      <DocumentEditor id={id} />
    </ClientDocumentWrapper>
  );
}
