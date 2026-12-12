$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$assets = Join-Path $root 'video-assets'
$ffmpeg = 'C:\Users\Seraj\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe'
$output = Join-Path $root 'FounderFirewall-staged-product-walkthrough.mp4'
$names = @('01-problem','02-workspace','03-request','04-evidence','05-checkpoint','06-outcome')
$args = @('-y','-hide_banner','-loglevel','warning')
foreach ($name in $names) { $args += @('-loop','1','-framerate','30','-t','16','-i',(Join-Path $assets ($name+'.png'))) }
$filter = @'
[0:v]zoompan=z=1.04:x='(iw-iw/zoom)*on/480':y='(ih-ih/zoom)/2':d=1:s=1920x1080:fps=30,setsar=1,trim=duration=16,setpts=PTS-STARTPTS[v0];
[1:v]zoompan=z=1.04:x='(iw-iw/zoom)*(1-on/480)':y='(ih-ih/zoom)/2':d=1:s=1920x1080:fps=30,setsar=1,trim=duration=16,setpts=PTS-STARTPTS[v1];
[2:v]zoompan=z=1.04:x='(iw-iw/zoom)*on/480':y='(ih-ih/zoom)/2':d=1:s=1920x1080:fps=30,setsar=1,trim=duration=16,setpts=PTS-STARTPTS[v2];
[3:v]zoompan=z=1.04:x='(iw-iw/zoom)*(1-on/480)':y='(ih-ih/zoom)/2':d=1:s=1920x1080:fps=30,setsar=1,trim=duration=16,setpts=PTS-STARTPTS[v3];
[4:v]zoompan=z=1.04:x='(iw-iw/zoom)*on/480':y='(ih-ih/zoom)/2':d=1:s=1920x1080:fps=30,setsar=1,trim=duration=16,setpts=PTS-STARTPTS[v4];
[5:v]zoompan=z=1.04:x='(iw-iw/zoom)*(1-on/480)':y='(ih-ih/zoom)/2':d=1:s=1920x1080:fps=30,setsar=1,trim=duration=16,setpts=PTS-STARTPTS[v5];
[v0][v1]xfade=transition=fade:duration=0.7:offset=15.3[x1];
[x1][v2]xfade=transition=fade:duration=0.7:offset=30.6[x2];
[x2][v3]xfade=transition=fade:duration=0.7:offset=45.9[x3];
[x3][v4]xfade=transition=fade:duration=0.7:offset=61.2[x4];
[x4][v5]xfade=transition=fade:duration=0.7:offset=76.5,subtitles=filename='video-assets/captions.srt':force_style='FontName=Arial,FontSize=27,PrimaryColour=&H00FFFFFF,OutlineColour=&H99151F31,BackColour=&H99151F31,BorderStyle=3,Outline=9,Shadow=0,Alignment=2,MarginV=46',format=yuv420p[outv]
'@
$filterPath = Join-Path $assets 'render.filter'
Set-Content -Path $filterPath -Value $filter.Trim() -Encoding utf8
$args += @('-filter_complex_script',$filterPath,'-map','[outv]','-an','-c:v','libx264','-preset','fast','-crf','19','-r','30','-movflags','+faststart',$output)
& $ffmpeg @args
if ($LASTEXITCODE -ne 0) { throw "ffmpeg exited with $LASTEXITCODE" }
Write-Output $output
