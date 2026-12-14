export type Personagem = "mae" | "filho" | "pai" | "vo" | "leo";
export type Quem = "narrador" | Personagem;
export interface FalaRoteiro { id: string; quem: Quem; texto: string; emocao?: string }
export interface Roteiro { premissa: string; etapas: string[]; virada: string; final: string; falas: FalaRoteiro[] }
export interface FalaLinha extends FalaRoteiro { arquivo: string; inicio: number; duracao: number; palavras: { texto: string; inicio: number }[] }
export interface Linha { falas: FalaLinha[]; total: number } // segundos
/** `depois`: segundos depois do início da palavra (ou da fala), para cortar dentro de um silêncio longo; fica dentro da fala. */
export interface Ancora { fala: string; palavra?: number; depois?: number }
export type AlvoCamera = `rosto:${Personagem}` | `corpo:${Personagem}` | "grupo" | "fixo";
export interface Camera { alvo: AlvoCamera; z: number; x?: number; y?: number }
export interface Atuacao { expr: string; pose: string; posicao: number; variante?: string } // posicao = x no mundo
export type TipoAcao = "entrar" | "sair" | "andar" | "pular" | "cair" | "tremer" | "girar" | "transformar";
export interface Acao { quem: Personagem; tipo: TipoAcao; em?: Ancora; duracao?: number; ate?: number; variante?: string; lado?: "esquerda" | "direita" }
export interface Objeto { id: string; tipo: string; posicao: { x: number; y: number }; aparece: Ancora; some?: Ancora }
export interface Plano { em: Ancora; cenario: string; cam: Camera; elenco: Partial<Record<Personagem, Atuacao>>; acoes?: Acao[]; carimbo?: string; tremor?: boolean; semEmpurrao?: boolean; efeitoExtra?: { som: string; volume?: number } }
export interface PlanosArquivo { planos: Plano[]; objetos?: Objeto[] }
export type Status = "regra" | "roteiro" | "roteiro-aprovado" | "planos" | "produzido" | "aprovado" | "publicado";
export interface EpisodioMeta { numero: string; regra: string; status: Status; voz: "rascunho" | "elevenlabs"; titulo?: string; descricao?: string; hashtags?: string[]; textoInstagram?: string; publicacao?: Publicacao }
/** Gravado quando o dono confirma a postagem: link, data e hora (ISO, horário local) e quando fazer a análise de 48 h. */
export interface Publicacao { youtube?: string; instagram?: string; em: string; analiseEm: string }
export interface Episodio { meta: EpisodioMeta; roteiro: Roteiro; linha: Linha; planos: PlanosArquivo }
