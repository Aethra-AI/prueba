import { Layout } from "@/components/layout/Layout";
import { FlowBuilderEnhanced } from "@/components/chatbot/FlowBuilderEnhanced";

export default function Chatbot() {
  return (
    <Layout>
      <div className="h-[calc(100vh-4rem)]">
        <FlowBuilderEnhanced />
      </div>
    </Layout>
  );
}