param([Parameter(Mandatory=$true)][string]$Catalog,[string]$OutputDir="$PWD\NOVA-Narration")
$ErrorActionPreference="Stop"
Add-Type -AssemblyName System.Speech
$synth=New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
 $voices=@($synth.GetInstalledVoices() | Where-Object {$_.Enabled -and $_.VoiceInfo.Culture.TwoLetterISOLanguageName -eq "hi"})
 if($voices.Count -eq 0){throw "No Hindi desktop speech voice installed. Install a Hindi speech voice in Windows and verify it is available to System.Speech."}
 $synth.SelectVoice($voices[0].VoiceInfo.Name)
 $synth.Rate=-1
 $data=Get-Content -LiteralPath $Catalog -Raw -Encoding UTF8 | ConvertFrom-Json
 New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
 foreach($row in $data.rows){
  $entry=$data.storyboards.PSObject.Properties[$row.id]
  if(!$entry -or !$entry.Value.story){continue}
  $story=$entry.Value.story
  $script=($story.scenes | ForEach-Object {$_.narration}) -join "`r`n"
  if([string]::IsNullOrWhiteSpace($script)){continue}
  $name=($row.id -replace '[^a-zA-Z0-9-]','-')+'.wav'
  $target=Join-Path $OutputDir $name
  $temp=$target+'.tmp'
  try {
   $synth.SetOutputToWaveFile($temp)
   $synth.Speak($script)
   $synth.SetOutputToNull()
   Move-Item -LiteralPath $temp -Destination $target -Force
   Write-Host "Saved $target"
  } finally { $synth.SetOutputToNull(); if(Test-Path -LiteralPath $temp){Remove-Item -LiteralPath $temp -Force} }
 }
} finally {$synth.Dispose()}
