import { ResponsiveLayout } from "./ResponsiveLayout";

interface LayoutProps {
  children: React.ReactNode;
  showToolbar?: boolean;
  toolbarContent?: React.ReactNode;
}

export function Layout({ children, showToolbar = false, toolbarContent }: LayoutProps) {
  return (
    <ResponsiveLayout showToolbar={showToolbar} toolbarContent={toolbarContent}>
      {children}
    </ResponsiveLayout>
  );
}