# Gera a voz de RASCUNHO de um episodio com a voz do Windows (Microsoft Maria, pt-BR), offline e gratis.
# Gera em 22050 Hz: nessa taxa nativa o tempo das palavras bate com o audio (em 44100 vem dobrado).
# Uso: powershell -ExecutionPolicy Bypass -File ferramentas/voz/rascunho.ps1 -Episodio EP000
# Saida: public/episodios/<Episodio>/voz/<id>.wav (22050 Hz, mono, 16 bits) e public/episodios/<Episodio>/linha.json
# Na versao de publicacao este passo e trocado pela ElevenLabs (ver elevenlabs/README.md), mantendo o mesmo linha.json.
param(
    [Parameter(Mandatory = $true)][string]$Episodio,
    [string]$Raiz = "",
    [double]$Intervalo = 0.12,
    [double]$Inicio = 0.15
)
$ErrorActionPreference = 'Stop'
if (-not $Raiz) { $Raiz = (Resolve-Path (Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) '..\..')).Path }
Add-Type -AssemblyName System.Speech
Add-Type -ReferencedAssemblies System.Speech -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Speech.Synthesis;
using System.Speech.AudioFormat;
public class Palavra { public string Texto; public double Inicio; }
public static class VozRascunho {
    public static List<Palavra> Falar(string ssml, string arquivo, string voz) {
        var palavras = new List<Palavra>();
        using (var s = new SpeechSynthesizer()) {
            s.SelectVoice(voz);
            s.SetOutputToWaveFile(arquivo, new SpeechAudioFormatInfo(22050, AudioBitsPerSample.Sixteen, AudioChannel.Mono));
            s.SpeakProgress += (o, e) => { lock (palavras) palavras.Add(new Palavra { Texto = e.Text, Inicio = e.AudioPosition.TotalSeconds }); };
            s.SpeakSsml(ssml);
            s.SetOutputToNull();
        }
        return palavras;
    }
}
"@

# A voz pt-BR do Windows precisa estar instalada.
$NomeVoz = 'Microsoft Maria Desktop'
$sintetizador = New-Object System.Speech.Synthesis.SpeechSynthesizer
$instaladas = @($sintetizador.GetInstalledVoices() | ForEach-Object { $_.VoiceInfo.Name })
$sintetizador.Dispose()
if ($instaladas -notcontains $NomeVoz) {
    $lista = if ($instaladas.Count) { $instaladas -join ', ' } else { 'nenhuma' }
    Write-Host "A voz '$NomeVoz' nao esta instalada neste Windows (vozes instaladas: $lista)." -ForegroundColor Red
    Write-Host 'Instale a voz pt-BR: Configuracoes > Hora e idioma > Idioma e regiao > Portugues (Brasil) > Opcoes de idioma > Fala (baixar).'
    exit 1
}

# Cada personagem = mesma voz com tom e velocidade diferentes.
$perfis = @{
    narrador = @{ pitch = 'medium'; rate = 'fast' }
    mae      = @{ pitch = 'high';   rate = 'fast' }
    filho    = @{ pitch = 'x-high'; rate = 'fast' }
    pai      = @{ pitch = 'low';    rate = 'medium' }
    vo       = @{ pitch = 'x-low';  rate = 'medium' }
    leo      = @{ pitch = 'x-high'; rate = 'fast' }
}

$roteiro = Join-Path $Raiz "episodios\$Episodio\roteiro.json"
if (-not (Test-Path $roteiro)) { throw "roteiro nao encontrado: $roteiro" }
$pasta = Join-Path $Raiz "public\episodios\$Episodio"
$vozDir = Join-Path $pasta 'voz'
New-Item -ItemType Directory -Force $vozDir | Out-Null
$vozDir = (Resolve-Path $vozDir).Path

$dados = Get-Content $roteiro -Raw -Encoding UTF8 | ConvertFrom-Json
$t = $Inicio
$falas = @()
foreach ($f in $dados.falas) {
    $p = $perfis[[string]$f.quem]
    if (-not $p) { throw "personagem sem perfil de voz: $($f.quem)" }
    $texto = [System.Security.SecurityElement]::Escape($f.texto)
    $ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='pt-BR'><prosody pitch='$($p.pitch)' rate='$($p.rate)'>$texto</prosody></speak>"
    $arquivo = Join-Path $vozDir "$($f.id).wav"
    $palavras = [VozRascunho]::Falar($ssml, $arquivo, $NomeVoz)
    $duracao = ((Get-Item $arquivo).Length - 44) / 44100.0   # 22050 Hz * 2 bytes, mono
    # O SAPI as vezes entrega tempos de palavra alem do fim do audio (deriva apos pausas de pontuacao).
    # Se a ultima palavra cair fora da fala, comprime os tempos para ela comecar 0,15 s antes do fim
    # (numa fala muito curta, na metade dela: assim k fica sempre > 0).
    $ultima = if ($palavras.Count -gt 0) { $palavras[$palavras.Count - 1].Inicio } else { 0 }
    if ($ultima -gt 0 -and $ultima -ge $duracao - 0.05) {
        $k = [math]::Max($duracao - 0.15, $duracao * 0.5) / $ultima
        foreach ($w in $palavras) { $w.Inicio = $w.Inicio * $k }
        Write-Warning ("{0}: tempos das palavras comprimidos (x{1:N3})" -f $f.id, $k)
    }
    $falas += [ordered]@{
        id = $f.id; quem = $f.quem; texto = $f.texto; arquivo = "voz/$($f.id).wav"
        inicio = [math]::Round($t, 3); duracao = [math]::Round($duracao, 3)
        palavras = @($palavras | ForEach-Object { [ordered]@{ texto = $_.Texto; inicio = [math]::Round($_.Inicio, 3) } })
    }
    $t += $duracao + $Intervalo
}
# total = fim da ultima fala + 0,6 s ($t ja inclui o intervalo apos a ultima fala)
$fim = $t - $Intervalo
$linha = [ordered]@{ falas = $falas; total = [math]::Round($fim + 0.6, 3) }
$json = $linha | ConvertTo-Json -Depth 6
[System.IO.File]::WriteAllText((Join-Path $pasta 'linha.json'), $json, (New-Object System.Text.UTF8Encoding $false))
"{0} falas, {1:N1} s no total" -f $falas.Count, $linha.total
