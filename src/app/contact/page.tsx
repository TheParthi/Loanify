import { PageTitle, SitePage } from '@/components/site-shell';
import { primaryButton, section } from '@/lib/ui';

export default function ContactPage() {
  return (
    <SitePage>
      <div className={section}>
        <PageTitle title="Contact">
          There is no branch, phone line or loan officer, because Loanify is a student project. Questions about the code are welcome on GitHub.
        </PageTitle>
        <a href="https://github.com/TheParthi/Loanify/issues" className={primaryButton}>Open an issue on GitHub</a>
      </div>
    </SitePage>
  );
}
