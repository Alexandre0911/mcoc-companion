Unicode true
!include MUI2.nsh
!include FileFunc.nsh
!ifndef VERSAO
  !error "Usa: makensis -DVERSAO=x.y.z instalador.nsi"
!endif
Name "Quem levo"
OutFile "Quem-levo-Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Quem levo"
SetCompressor /SOLID lzma
!define MUI_ICON "..\src-tauri\icons\icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\quem-levo.exe"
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
  Exec '"$INSTDIR\quem-levo.exe"'
FunctionEnd
Function .onInstSuccess
  Call Abrir
FunctionEnd
Function .onInstFailed
  Call Abrir
FunctionEnd
Section
  ; Enquanto a aplicação estiver aberta, o Windows não deixa substituí-la
  StrCpy $2 0
  espera:
  IfFileExists "$INSTDIR\quem-levo.exe" 0 livre
  ClearErrors
  FileOpen $3 "$INSTDIR\quem-levo.exe" a
  IfErrors ocupado
  FileClose $3
  Goto livre
  ocupado:
  IntOp $2 $2 + 1
  Sleep 250
  IntCmp $2 80 0 espera
  MessageBox MB_RETRYCANCEL "Fecha o Quem levo para continuar." /SD IDCANCEL IDRETRY espera
  Abort
  livre:
  SetOutPath "$INSTDIR"
  File "quem-levo.exe"
  File "WebView2Loader.dll"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$SMPROGRAMS\Quem levo.lnk" "$INSTDIR\quem-levo.exe"
  CreateShortcut "$DESKTOP\Quem levo.lnk" "$INSTDIR\quem-levo.exe"
  WriteRegStr HKCU "${UN}" "DisplayName" "Quem levo"
  WriteRegStr HKCU "${UN}" "DisplayVersion" "${VERSAO}"
  WriteRegStr HKCU "${UN}" "DisplayIcon" "$INSTDIR\quem-levo.exe"
  WriteRegStr HKCU "${UN}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${UN}" "NoModify" 1
SectionEnd
Section "Uninstall"
  ; O plantel em AppData fica guardado de propósito
  Delete "$INSTDIR\quem-levo.exe"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Quem levo.lnk"
  Delete "$DESKTOP\Quem levo.lnk"
  DeleteRegKey HKCU "${UN}"
SectionEnd
