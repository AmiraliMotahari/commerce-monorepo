import Footer from "@/components/layout/footer";

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="mx-auto max-w-(--breakpoint-2xl) px-4 pb-4">
        {children}
      </div>
      <Footer />
    </>
  );
}
