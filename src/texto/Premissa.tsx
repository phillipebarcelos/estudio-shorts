import { TEXTO, TINTA } from "./estilo";

// A premissa no alto da tela: enquanto o narrador a lê e na volta do loop.
export const Premissa: React.FC<{ texto: string }> = ({ texto }) => (
  <div
    style={{
      ...TEXTO,
      position: "absolute",
      top: 150,
      left: 60,
      right: 60,
      fontSize: texto.length <= 64 ? 100 : 80, // premissa curta (≤ 10 palavras) ganha letra maior
      color: "#fff",
      WebkitTextStroke: `16px ${TINTA}`,
      paintOrder: "stroke fill",
    }}
  >
    {texto}
  </div>
);
