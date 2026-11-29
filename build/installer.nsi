Unicode true
SetCompressor /SOLID lzma

!include "MUI2.nsh"

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Komuta kurulumu"
!define MUI_WELCOMEPAGE_TEXT "Komuta bu bilgisayara kurulacak.$\r$\n$\r$\nHesap bilgilerin yalnız bu cihazda durur. Kurulum yönetici izni istemez."
!define MUI_DIRECTORYPAGE_TEXT_TOP "Komuta'nın kurulacağı klasör."
!define MUI_FINISHPAGE_TITLE "Komuta kuruldu"
!define MUI_FINISHPAGE_TEXT "Masaüstündeki Komuta kısayolundan açabilirsin."
!define MUI_FINISHPAGE_RUN "$INSTDIR\Komuta.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Komuta'yı şimdi aç"

Name "Komuta"
OutFile "../release/Komuta-Setup.exe"
InstallDir "$LOCALAPPDATA\Komuta"
RequestExecutionLevel user
ShowInstDetails show

VIProductVersion "0.1.0.0"
VIAddVersionKey "ProductName" "Komuta"
VIAddVersionKey "FileDescription" "Komuta kurulumu"
VIAddVersionKey "FileVersion" "0.1.0"
VIAddVersionKey "CompanyName" "Komuta"
VIAddVersionKey "LegalCopyright" "Komuta"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Turkish"
!insertmacro MUI_LANGUAGE "English"

Section "Komuta"
  SetOutPath "$INSTDIR"
  File /r "../release/win-unpacked/*.*"
  CreateShortCut "$DESKTOP\Komuta.lnk" "$INSTDIR\Komuta.exe" "" "$INSTDIR\icon.ico" 0
  CreateShortCut "$SMPROGRAMS\Komuta.lnk" "$INSTDIR\Komuta.exe" "" "$INSTDIR\icon.ico" 0
  WriteUninstaller "$INSTDIR\Kaldir.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Komuta" "DisplayName" "Komuta"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Komuta" "UninstallString" "$\"$INSTDIR\Kaldir.exe$\""
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Komuta" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Komuta" "Publisher" "Komuta"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Komuta" "DisplayVersion" "0.1.0"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Komuta" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Komuta" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\Komuta.lnk"
  Delete "$SMPROGRAMS\Komuta.lnk"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Komuta"
  RMDir /r "$INSTDIR"
SectionEnd
