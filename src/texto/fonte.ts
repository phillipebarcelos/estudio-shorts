import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

// Fredoka (SIL OFL, public/fontes/Fredoka-OFL.txt), a fonte da identidade "Os Kubo".
// Só o arquivo latino: cobre todos os acentos do português.
export const FONTE = "'Fredoka', 'Arial Black', 'Segoe UI Black', sans-serif";
const ARQUIVO = "fontes/fredoka-latin-700-normal.woff2";

// Segura o quadro até a fonte carregar, em cada aba do render (chamar no topo de cada composição).
export function useFonte() {
  // fora do navegador (testes) não há o que carregar
  const [handle] = useState(() => (typeof window === "undefined" ? null : delayRender("Carregando a fonte Fredoka")));
  useEffect(() => {
    if (handle === null) return;
    const face = new FontFace("Fredoka", `url('${staticFile(ARQUIVO)}') format('woff2')`, { weight: "700" });
    face
      .load()
      .then((f) => {
        document.fonts.add(f);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
}
