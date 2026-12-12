$ErrorActionPreference = 'Stop'
$target = Join-Path (Get-Location) 'founder-firewall\video-assets'
$script:parts = [System.Collections.Generic.List[string]]::new()
function Txt([int]$x,[int]$y,[int]$size,[string]$content,[string]$color='#1D273B',[string]$weight='400',[string]$extra='') { $e=[System.Security.SecurityElement]::Escape($content); $script:parts.Add("<text x=`"$x`" y=`"$y`" font-family=`"Arial, Inter, sans-serif`" font-size=`"$size`" font-weight=`"$weight`" fill=`"$color`" $extra>$e</text>") }
function Rect([int]$x,[int]$y,[int]$w,[int]$h,[string]$fill='#FFFFFF',[int]$r=16,[string]$stroke='none') { $script:parts.Add("<rect x=`"$x`" y=`"$y`" width=`"$w`" height=`"$h`" rx=`"$r`" fill=`"$fill`" stroke=`"$stroke`" stroke-width=`"1.5`"/>") }
function Circle([int]$x,[int]$y,[int]$r,[string]$fill) { $script:parts.Add("<circle cx=`"$x`" cy=`"$y`" r=`"$r`" fill=`"$fill`"/>") }
function Base([string]$section,[string]$title,[string]$subtitle) {
 $script:parts=[System.Collections.Generic.List[string]]::new()
 $script:parts.Add('<defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#F8FAFF"/><stop offset="1" stop-color="#EEF2FA"/></linearGradient><filter id="shadow" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="16" stdDeviation="22" flood-color="#15203B" flood-opacity=".12"/></filter></defs><rect width="1920" height="1080" fill="url(#bg)"/>')
 Txt 140 118 20 'FOUNDER FIREWALL' '#24385F' '700' 'letter-spacing="3"'; Txt 1778 118 18 'PRODUCT WALKTHROUGH' '#7B879F' '600' 'text-anchor="end" letter-spacing="2"'; Txt 140 192 18 $section.ToUpper() '#6279D7' '700' 'letter-spacing="3"'; Txt 140 252 58 $title '#15213A' '700'; Txt 140 302 25 $subtitle '#6D7890' '400'
 $script:parts.Add('<rect x="140" y="1010" width="1640" height="1" fill="#DDE3EF"/>'); Txt 140 1048 16 'Synthetic demo workspace · sample Northstar Labs data' '#8791A4' '400'; Txt 1780 1048 16 'FOUNDER FIREWALL' '#8791A4' '700' 'text-anchor="end" letter-spacing="2"'
}
function Browser([int]$y=355) {
 Rect 140 $y 1640 600 '#FFFFFF' 24 '#E1E6F0'; $script:parts.Add('<rect x="140" y="'+$y+'" width="1640" height="58" rx="24" fill="#FBFCFE"/><rect x="140" y="'+($y+36)+'" width="1640" height="22" fill="#FBFCFE"/><path d="M140 '+($y+58)+'H1780" stroke="#E7EBF2"/>')
 Circle 177 ($y+29) 7 '#F07E7B'; Circle 200 ($y+29) 7 '#EDC45E'; Circle 223 ($y+29) 7 '#5CBF83'; Rect 298 ($y+14) 1180 30 '#F2F4F8' 10; Txt 332 ($y+35) 14 'founderfirewall.app / workspace' '#7E889B'; Txt 1745 ($y+36) 15 'Secure workspace' '#8993A6' '500' 'text-anchor="end"'
 $script:parts.Add('<rect x="140" y="'+($y+58)+'" width="260" height="542" fill="#FCFCFE"/><path d="M400 '+($y+58)+'V'+($y+600)+'" stroke="#E8EBF2"/>'); $script:parts.Add('<rect x="165" y="'+($y+77)+'" width="34" height="34" rx="11" fill="#243B71"/>'); Txt 182 ($y+101) 19 '✦' '#FFFFFF' '700' 'text-anchor="middle"'; Txt 211 ($y+99) 22 'FounderFirewall' '#22385F' '700'; Txt 211 ($y+121) 10 'DECISION INTELLIGENCE' '#8893A7' '700' 'letter-spacing="1.3"'; Txt 177 ($y+174) 12 'WORKSPACE' '#9AA3B2' '700' 'letter-spacing="1.8"'
 Txt 190 ($y+216) 16 'Overview' '#57657C' '600'; Rect 158 ($y+231) 215 42 '#EEF1FF' 12; Txt 190 ($y+260) 16 'Approval inbox' '#5067CE' '700'; Txt 190 ($y+311) 16 'Knowledge base' '#657188'; Txt 190 ($y+358) 16 'Delegation rules' '#657188'; Txt 190 ($y+405) 16 'Impact and insights' '#657188'
 Txt 430 ($y+94) 14 'Northstar Labs   /   Workspace' '#8792A5' '500'; Circle 1607 ($y+90) 5 '#21A77A'; Txt 1622 ($y+95) 12 'SYNTHETIC DATA' '#728099' '700' 'letter-spacing="1.3"'
}
# Scene 1: the interruption problem
Base 'THE PROBLEM' 'Every interruption costs focus.' 'Routine questions add up. Risky decisions still deserve a human.'
Rect 140 370 1640 570 '#FFFFFF' 28; Txt 215 452 17 'A FOUNDERS MORNING' '#8792A5' '700' 'letter-spacing="2"'; Txt 215 528 42 'Small questions. High context switching.' '#1D2941' '650';
Rect 215 585 690 132 '#F6F8FC' 18; Circle 255 626 15 '#DCE5FF'; Txt 255 632 13 'M' '#4964CF' '700' 'text-anchor="middle"'; Txt 292 620 16 'Maya · People' '#526078' '600'; Txt 292 652 22 'Can I work remotely next Friday?' '#29354B' '500'; Txt 292 685 15 'Routine policy question' '#8B95A7'
Rect 1015 585 690 132 '#FFF7F1' 18; Circle 1055 626 15 '#FFE8D7'; Txt 1055 632 13 'A' '#C27543' '700' 'text-anchor="middle"'; Txt 1092 620 16 'Arjun · Sales' '#526078' '600'; Txt 1092 652 22 'Can we offer a 22% discount?' '#29354B' '500'; Txt 1092 685 15 'Requires a careful policy check' '#8B95A7'
Txt 215 790 19 'One workspace can sort the routine, surface exceptions, and protect founder attention.' '#54617A' '500'
$svg='<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">'+($script:parts -join '')+'</svg>'; [IO.File]::WriteAllText((Join-Path $target '01-problem.svg'),$svg,[Text.Encoding]::UTF8)
# Scene 2: overview
Base 'THE WORKSPACE' 'One view for the decisions that matter.' 'A clean queue makes attention visible without hiding who decides.'
Browser 355; Txt 450 510 12 'DECISION INTELLIGENCE · LIVE WORKSPACE' '#657AD6' '700' 'letter-spacing="2"'; Txt 450 574 35 'Protect the time that matters.' '#202C43' '700'; Txt 450 611 16 'Routine decisions, filtered. Important ones, surfaced.' '#788398'
$metrics=@(@('AWAITING YOUR REVIEW','4'),@('REQUESTS RESOLVED','5'),@('FOCUS RECLAIMED','17m'),@('KNOWLEDGE DOCS','12')); $mx=450; foreach($m in $metrics){ Rect $mx 660 295 142 '#FFFFFF' 16 '#E9EDF5'; Txt ($mx+22) 696 12 $m[0] '#8A94A7' '700' 'letter-spacing="1"'; Txt ($mx+22) 757 38 $m[1] '#263652' '700'; $mx+=315 }
Txt 450 850 14 'Modeled time savings are an estimate, not a measured outcome.' '#8993A4'
$svg='<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">'+($script:parts -join '')+'</svg>'; [IO.File]::WriteAllText((Join-Path $target '02-workspace.svg'),$svg,[Text.Encoding]::UTF8)
# Scene 3: case review
Base 'PRODUCT IN ACTION' 'A 22% discount request needs review.' 'The request, suggested response, and source trail stay together.'
Browser 355; Txt 450 507 13 'DECISION BRIEF · SALES' '#657AD6' '700' 'letter-spacing="2"'; Txt 450 556 29 'Customer requests a 22% discount' '#202C43' '700'; Txt 450 590 15 'Asked by Zoya Khan · Priority: Urgent · Status: Needs review' '#7C879A'
Rect 445 620 790 190 '#FFFFFF' 17 '#E8ECF4'; Txt 475 657 12 'ORIGINAL QUESTION' '#8A94A7' '700' 'letter-spacing="1.5"'; Txt 475 702 22 'Can we offer this customer a 22% discount' '#33415C' '500'; Txt 475 736 22 'to close the annual contract this week?' '#33415C' '500'; Txt 475 779 14 'Suggested owner: Founder     ·     Action: Escalate for approval' '#72809A' '600'
Rect 1260 620 475 190 '#F7F8FD' 17 '#E8ECF4'; Txt 1290 657 12 'AI REVIEW SUMMARY' '#687BD3' '700' 'letter-spacing="1.5"'; Txt 1290 710 42 '58%' '#29385A' '700'; Txt 1390 704 16 'Evidence confidence' '#69758D' '500'; Txt 1290 749 15 '2 verified policy sources' '#586881' '500'; Txt 1290 781 15 'Escalated for founder approval' '#586881' '500'
$svg='<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">'+($script:parts -join '')+'</svg>'; [IO.File]::WriteAllText((Join-Path $target '03-request.svg'),$svg,[Text.Encoding]::UTF8)
# Scene 4: evidence trail
Base 'EVIDENCE FIRST' 'Read the policy behind the recommendation.' 'The founder can inspect the exact source excerpt before deciding.'
Browser 355; Rect 470 430 1120 425 '#FFFFFF' 22 '#E3E8F1'; Txt 520 488 13 'SOURCE VERIFICATION' '#657AD6' '700' 'letter-spacing="2"'; Txt 520 542 26 'Discount approval matrix' '#24334E' '700'; Txt 520 570 15 'Sales · Exact indexed excerpt · Version 2.1' '#8490A4'; $script:parts.Add('<path d="M520 597H1540" stroke="#E8ECF2"/>')
Txt 520 646 20 'Standard published pricing is the baseline. Discounts above 5% may be proposed' '#57647B' '400'; $script:parts.Add('<rect x="514" y="659" width="886" height="38" rx="8" fill="#EFF2FF"/>'); Txt 520 686 20 'by Account Executives, but must be reviewed before a customer quote.' '#5365B3' '600'; Txt 520 737 20 'Discounts above 10% always require founder approval and written justification.' '#57647B' '400'; Rect 520 785 340 38 '#EAF7F2' 10; Txt 540 810 14 '✓  Source linked to this analysis' '#248165' '700'
$svg='<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">'+($script:parts -join '')+'</svg>'; [IO.File]::WriteAllText((Join-Path $target '04-evidence.svg'),$svg,[Text.Encoding]::UTF8)
# Scene 5: checkpoint
Base 'HUMAN JUDGMENT' 'The agent pauses. The founder decides.' 'No response is released until an authorized reviewer completes the checkpoint.'
Browser 355; Rect 450 430 770 425 '#FFFFFF' 20 '#E5EAF2'; Rect 485 463 38 38 '#ECF1FF' 12; Txt 504 490 19 '✓' '#4D68D2' '700' 'text-anchor="middle"'; Txt 545 478 12 'MANDATORY CHECKPOINT' '#6479D4' '700' 'letter-spacing="1.6"'; Txt 485 532 28 'The decision needs your judgment.' '#24314A' '700'; Txt 485 571 16 'Verify sources, consider exceptions, and choose what happens next.' '#7A8599'; Rect 485 609 700 96 '#F6F8FD' 14 '#EAEDF4'; Rect 506 632 20 20 '#5168D0' 4; Txt 516 648 14 '✓' '#FFFFFF' '700' 'text-anchor="middle"'; Txt 544 640 15 'I reviewed the cited evidence and considered' '#46536C' '500'; Txt 544 665 15 'the counterargument.' '#46536C' '500'; Rect 485 730 230 52 '#5068D6' 12; Txt 600 763 16 'Review and approve' '#FFFFFF' '700' 'text-anchor="middle"'; Rect 735 730 205 52 '#FFFFFF' 12 '#DDE3EE'; Txt 838 763 16 'Edit before approval' '#56647C' '600' 'text-anchor="middle"'; Rect 960 730 130 52 '#FFFFFF' 12 '#DDE3EE'; Txt 1025 763 16 'Escalate' '#56647C' '600' 'text-anchor="middle"'
Rect 1270 430 450 425 '#F6F8FD' 20 '#E6EAF2'; Txt 1310 484 13 'DECISION BOUNDARY' '#687BD3' '700' 'letter-spacing="1.5"'; Txt 1310 540 24 'What the agent does' '#24314A' '700'; Txt 1310 577 17 '• Retrieves policy evidence' '#626F86'; Txt 1310 608 17 '• Drafts and challenges a reply' '#626F86'; Txt 1310 639 17 '• Flags risk and uncertainty' '#626F86'; $script:parts.Add('<path d="M1310 665H1680" stroke="#E0E5EF"/>'); Txt 1310 710 24 'What the human decides' '#24314A' '700'; Txt 1310 750 17 'Approve, edit, reject, or escalate.' '#626F86'; Txt 1310 789 15 'Every action is recorded with a reason.' '#8490A4'
$svg='<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">'+($script:parts -join '')+'</svg>'; [IO.File]::WriteAllText((Join-Path $target '05-checkpoint.svg'),$svg,[Text.Encoding]::UTF8)
# Scene 6: outcome
Base 'THE OUTCOME' 'Less sorting. More time for the call.' 'Grounded answers move forward. Exceptions reach the right person.'
Rect 140 380 1640 540 '#FFFFFF' 28; Txt 230 475 16 'FOUNDER FIREWALL' '#687BD3' '700' 'letter-spacing="2.5"'; Txt 230 558 48 'Give attention back to founders.' '#1D2941' '700'; Txt 230 611 23 'Every consequential decision remains visible, explainable, and human-owned.' '#6E7A90'
Rect 230 686 430 126 '#F6F8FD' 18 '#EBEEF5'; Circle 277 733 20 '#EBF6F2'; Txt 277 740 19 '✓' '#218267' '700' 'text-anchor="middle"'; Txt 316 727 19 'Grounded in company knowledge' '#33415C' '600'; Txt 316 760 15 'Cited sources, uncertainty, and trace' '#7D889B'
Rect 690 686 430 126 '#F6F8FD' 18 '#EBEEF5'; Circle 737 733 20 '#EEF1FF'; Txt 737 740 19 '✓' '#536BD4' '700' 'text-anchor="middle"'; Txt 776 727 19 'Human approval before release' '#33415C' '600'; Txt 776 760 15 'The person accountable makes the call' '#7D889B'
Rect 1150 686 430 126 '#F6F8FD' 18 '#EBEEF5'; Circle 1197 733 20 '#FFF4E8'; Txt 1197 740 19 '↗' '#C18145' '700' 'text-anchor="middle"'; Txt 1236 727 19 'Time saved is clearly labeled' '#33415C' '600'; Txt 1236 760 15 'Modeled estimates, not measured claims' '#7D889B'
Txt 230 865 18 'Founder Firewall · Decision intelligence with a human checkpoint' '#657189' '500'
$svg='<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">'+($script:parts -join '')+'</svg>'; [IO.File]::WriteAllText((Join-Path $target '06-outcome.svg'),$svg,[Text.Encoding]::UTF8)




