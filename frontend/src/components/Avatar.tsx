const COLORS = ['#5856d6', '#0a7f99', '#6e6e73', '#c93400', '#d30f45'];

export function Avatar({ name, size = 'xs' }: { name: string; size?: 'xs' | 'sm' | 'md' }) {
  const color = COLORS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % COLORS.length];
  const dim = { xs: 'size-[22px] text-[9.5px]', sm: 'size-[30px] text-[11.5px]', md: 'size-10 text-sm' }[size];
  return (
    <span aria-hidden className={`inline-grid shrink-0 place-items-center rounded-full font-semibold text-white ${dim}`} style={{ background: color }}>
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}
