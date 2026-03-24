import { Navbar } from "@/components/layout/Navbar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 60, minHeight: "100dvh" }}>
        {children}
      </main>
    </>
  );
}
