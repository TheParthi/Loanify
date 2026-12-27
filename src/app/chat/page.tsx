import { ChatPanel } from '@/components/chat/chat-panel';
import { PageTitle, SitePage } from '@/components/site-shell';
import { section } from '@/lib/ui';

export default function ChatPage() {
  return (
    <SitePage>
      <div className={`${section} max-w-3xl`}>
        <PageTitle title="Demo assistant">It matches keywords in your question to a few set answers, and works out EMIs.</PageTitle>
        <div className="flex h-[32rem] flex-col overflow-hidden rounded-3xl bg-white shadow-lg">
          <ChatPanel />
        </div>
      </div>
    </SitePage>
  );
}
