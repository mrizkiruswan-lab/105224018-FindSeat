
export default function LoadingTempat() {
  return (
    <main
      aria-busy="true"
      className="mx-auto min-h-[70vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <p className="sr-only">Memuat katalog…</p>

      <div aria-hidden="true" className="animate-pulse">
        <div className="max-w-3xl">
          <div className="h-4 w-40 rounded bg-[#dce8e2]" />
          <div className="mt-3 h-10 w-72 max-w-full rounded bg-[#dce8e2]" />
          <div className="mt-4 h-5 max-w-2xl rounded bg-[#eaf1ed]" />
          <div className="mt-2 h-4 w-64 max-w-full rounded bg-[#eaf1ed]" />
          <div className="mt-4 h-12 rounded-xl border border-[#fcd34d] bg-amber-50" />
        </div>

        <div className="mt-8 rounded-2xl border border-[#dce8e2] bg-[#f1f7f3] p-5 sm:p-6">
          <div className="h-12 rounded-xl bg-white" />
          <div className="mt-5 h-4 w-32 rounded bg-[#dce8e2]" />
          <div className="mt-3 flex gap-2">
            <div className="h-10 w-20 rounded-full bg-[#dce8e2]" />
            <div className="h-10 w-28 rounded-full bg-[#eaf1ed]" />
            <div className="h-10 w-28 rounded-full bg-[#eaf1ed]" />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-3">
          <div className="h-7 w-40 rounded bg-[#dce8e2]" />
          <div className="h-5 w-28 rounded bg-[#eaf1ed]" />
        </div>

        <div className="mt-5 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="min-h-72 rounded-2xl border border-[#dce8e2] bg-white p-6"
            >
              <div className="flex justify-between gap-3">
                <div className="h-6 w-24 rounded-full bg-[#dce8e2]" />
                <div className="h-4 w-16 rounded bg-[#eaf1ed]" />
              </div>
              <div className="mt-5 h-6 w-2/3 rounded bg-[#dce8e2]" />
              <div className="mt-3 h-4 w-1/2 rounded bg-[#eaf1ed]" />
              <div className="mt-5 h-4 w-full rounded bg-[#eaf1ed]" />
              <div className="mt-2 h-4 w-4/5 rounded bg-[#eaf1ed]" />
              <div className="mt-5 h-16 rounded-xl bg-[#f1f7f3]" />
              <div className="mt-5 h-12 rounded-xl bg-[#dce8e2]" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
