export default function Logo({ light = false }) {
  return (
    <span className="inline-flex items-center gap-2 align-middle text-2xl font-extrabold">
      <img src="/logo.svg" alt="" className="h-9 w-9" />
      <span className={light ? 'text-white' : 'text-stone-900'}>Food<span className="text-brand-500">Flow</span></span>
    </span>
  );
}