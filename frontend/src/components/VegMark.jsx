export default function VegMark({ veg }) {
  const colour = veg === 'Y' ? 'border-green-600 text-green-600' : 'border-red-600 text-red-600';
  return <span title={veg === 'Y' ? 'Veg' : 'Non-veg'} className={`mr-1.5 inline-flex h-3.5 w-3.5 items-center justify-center border text-[8px] ${colour}`}>●</span>;
}
