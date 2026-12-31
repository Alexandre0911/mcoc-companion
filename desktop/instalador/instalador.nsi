Unicode true
!include MUI2.nsh
!include FileFunc.nsh
!ifndef VERSAO
  !error "Usa: makensis -DVERSAO=x.y.z instalador.nsi"
!endif
Name "MCOC Companion App"
OutFile "MCOC-Companion-App-Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\MCOC Companion App"
SetCompressor /SOLID lzma
!define MUI_ICON "..\src-tauri\icons\icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\mcoc-companion.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Portuguese"
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\QuemLevo"
Function .onInit
  ; O WebView2 vem com o Windows 11 e com a maioria dos Windows 10
  SetRegView 64
  ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  StrCmp $0 "" 0 ok
  ReadRegStr $0 HKCU "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  StrCmp $0 "" 0 ok
  MessageBox MB_OK "Falta o Microsoft Edge WebView2 Runtime. Instala-o a partir do site da Microsoft e volta a abrir este instalador."
  Abort
  ok:
FunctionEnd
; "/ABRIR" vem da própria aplicação, quando se atualiza
Function Abrir
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "/ABRIR" $1
  IfErrors +2
  Exec '"$INSTDIR\mcoc-companion.exe"'
FunctionEnd
Function .onInstSuccess
  Call Abrir
FunctionEnd
Function .onInstFailed
  Call Abrir
FunctionEnd
; Espera até o programa em $4 fechar: enquanto está aberto, o Windows não deixa substituí-lo
Function EsperarQueFeche
  StrCpy $2 0
  espera:
  IfFileExists "$4" 0 livre
  ClearErrors
  FileOpen $3 "$4" a
  IfErrors ocupado
  FileClose $3
  Goto livre
  ocupado:
  IntOp $2 $2 + 1
  Sleep 250
  IntCmp $2 80 0 espera
  MessageBox MB_RETRYCANCEL "Fecha a aplicação para continuar." /SD IDCANCEL IDRETRY espera
  Abort
  livre:
FunctionEnd
Section
  StrCpy $4 "$INSTDIR\mcoc-companion.exe"
  Call EsperarQueFeche
  ; Até à versão 0.3, a aplicação chamava-se "Quem levo". O plantel está noutra pasta e não é tocado
  StrCpy $5 "$LOCALAPPDATA\Programs\Quem levo"
  StrCpy $4 "$5\quem-levo.exe"
  Call EsperarQueFeche
  Delete "$5\quem-levo.exe"
  Delete "$5\WebView2Loader.dll"
  Delete "$5\Desinstalar.exe"
  RMDir "$5"
  Delete "$SMPROGRAMS\Quem levo.lnk"
  Delete "$DESKTOP\Quem levo.lnk"
  SetOutPath "$INSTDIR"
  File "mcoc-companion.exe"
  File "WebView2Loader.dll"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$SMPROGRAMS\MCOC Companion App.lnk" "$INSTDIR\mcoc-companion.exe"
  CreateShortcut "$DESKTOP\MCOC Companion App.lnk" "$INSTDIR\mcoc-companion.exe"
  WriteRegStr HKCU "${UN}" "DisplayName" "MCOC Companion App"
  WriteRegStr HKCU "${UN}" "DisplayVersion" "${VERSAO}"
  WriteRegStr HKCU "${UN}" "DisplayIcon" "$INSTDIR\mcoc-companion.exe"
  WriteRegStr HKCU "${UN}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${UN}" "NoModify" 1
SectionEnd
Section "Uninstall"
  ; O plantel em AppData fica guardado de propósito
  Delete "$INSTDIR\mcoc-companion.exe"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\MCOC Companion App.lnk"
  Delete "$DESKTOP\MCOC Companion App.lnk"
  DeleteRegKey HKCU "${UN}"
SectionEnd
