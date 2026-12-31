# Nagrywa kwestie filmu głosami systemowymi Windows (Adam i Paulina). Wejście: JSON z listą { plik, glos, ssml }.
param([string]$lista)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
[void][Windows.Storage.Streams.DataReader,Windows.Storage.Streams,ContentType=WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Wait-Op($op, $typ) { $t = $asTask.MakeGenericMethod($typ).Invoke($null, @($op)); $t.Wait(); $t.Result }
$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
foreach ($q in (Get-Content $lista -Raw -Encoding UTF8 | ConvertFrom-Json)) {
  $s.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -like "*$($q.glos)*" } | Select-Object -First 1
  $st = Wait-Op ($s.SynthesizeSsmlToStreamAsync($q.ssml)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $r = New-Object Windows.Storage.Streams.DataReader($st.GetInputStreamAt(0)); [void](Wait-Op ($r.LoadAsync([uint32]$st.Size)) ([uint32]))
  $b = New-Object byte[] $st.Size; $r.ReadBytes($b); [IO.File]::WriteAllBytes($q.plik, $b)
}
