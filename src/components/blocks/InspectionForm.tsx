import { leadTypeForPath } from '@/leads/form-path';

import { LeadForm } from '../forms/LeadForm';
import { Section, SectionHeading } from './Section';
import type { BlockOf } from './types';

/**
 * The public form block (CP-6.2). On the contact, quote and inspection pages
 * it renders that page's form; on every other page it renders the inspection
 * request, which is the offer the block makes (docs/CONTENT.md §6).
 *
 * The fields themselves are fixed and live in `src/components/forms/LeadForm`;
 * the block only supplies the heading and intro.
 */
export function InspectionForm({
  block,
  pagePath,
}: {
  block: BlockOf<'inspectionForm'>;
  pagePath?: string;
}) {
  return (
    <Section tone="alt" label={block.headline}>
      <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:items-start">
        <div>
          <SectionHeading>{block.headline}</SectionHeading>
          <p className="content-text mt-4 max-w-md text-base leading-relaxed text-ink-muted">
            {block.shortParagraph}
          </p>
        </div>
        <LeadForm type={leadTypeForPath(pagePath)} pagePath={pagePath ?? ''} />
      </div>
    </Section>
  );
}
