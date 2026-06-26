import type { Metadata } from 'next';
import CatchModelViewer from './CatchModelViewer';

/**
 * /lab/catch-model-viewer — read-only proof of the Catch / SafeOps Object
 * Model v1.2. Standalone noindex prototype: it demonstrates the model's
 * boundaries without presenting itself as a production safety system.
 */
export const metadata: Metadata = {
  title: 'Catch / SafeOps — Model Proof Viewer',
  description:
    'Read-only proof of the Catch / SafeOps Object Model v1.2. Standalone noindex prototype.',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CatchModelViewer />;
}
