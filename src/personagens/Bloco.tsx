// Um "bloco" com volume falso: cor base + faixa clara no topo + faixa escura à direita.
export const Bloco: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  cor: string;
  r?: number;
}> = ({ x, y, w, h, cor, r = 6 }) => {
  const lado = Math.min(w * 0.16, 20);
  const topo = Math.min(h * 0.12, 14);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={cor} />
      <rect x={x + w - lado} y={y} width={lado} height={h} rx={r} fill="#000" opacity={0.18} />
      <rect x={x} y={y} width={w} height={topo} rx={r} fill="#fff" opacity={0.22} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke="#1d1d2b" strokeWidth={5} />
    </g>
  );
};
