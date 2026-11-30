export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">SYSTEM / 05</p>
      <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Settings</h1>
      <div className="mt-10 max-w-3xl border border-white/[0.07] bg-[#111] p-6">
        <p className="text-[10px] font-bold tracking-widest text-[#777]">LOCAL WORKSPACE</p>
        <p className="mt-3 max-w-xl text-[12px] leading-6 text-[#777]">This prototype stores editable text and project metadata in browser local storage. Uploaded files are not transferred or permanently stored. Supabase integration remains pending.</p>
      </div>
    </div>
  );
}
