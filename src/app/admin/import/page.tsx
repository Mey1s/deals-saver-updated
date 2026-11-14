import type { Metadata } from 'next';
import { readCreatorsConfig } from '@/lib/amazon/creatorsApi';
import ImportForm from '@/components/admin/ImportForm';
import ui from '@/components/admin/admin-ui.module.css';

export const metadata: Metadata = { title: 'Import from Amazon' };
export const dynamic = 'force-dynamic';

export default function ImportPage() {
  const config = readCreatorsConfig();
  return (
    <>
      <header className={ui.pageHead}>
        <div>
          <p className={ui.eyebrow}>Catalog</p>
          <h1>Import from Amazon</h1>
          <p className={ui.mutedText}>
            Paste ASINs or product links. Title, images, features, price and your affiliate link are filled in from the Amazon Creators API.
          </p>
        </div>
      </header>
      {'missing' in config ? (
        <p className={ui.warnNote}>
          The Amazon Creators API is not configured. Set {config.missing.join(', ')} in the environment to enable importing.
        </p>
      ) : (
        <ImportForm />
      )}
    </>
  );
}
