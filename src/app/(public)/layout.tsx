import Footer from "@/components/layout/Footer";

interface PublicLayoutProps {
  children: React.ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gf-bg">
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
