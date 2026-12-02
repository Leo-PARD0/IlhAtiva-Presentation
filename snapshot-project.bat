@echo off
setlocal

for %%I in ("%~dp0.") do set "PROJECT_ROOT=%%~fI"
for %%I in ("%PROJECT_ROOT%\..") do set "PROJECT_PARENT=%%~fI"
for %%I in ("%PROJECT_ROOT%") do set "PROJECT_NAME=%%~nxI"
set "BACKUP_ROOT=%PROJECT_PARENT%\_project-snapshots\%PROJECT_NAME%"

call :validateProject
if errorlevel 1 goto finish

:menu
echo.
echo Projeto: %PROJECT_NAME%
echo Pasta:   %PROJECT_ROOT%
echo.
echo 1. Criar copia de seguranca
echo 2. Restaurar uma copia
echo 3. Preparar este projeto
echo 4. Migrar somente a venv
echo 0. Sair
set "ACTION="
set /p "ACTION=Escolha uma opcao: "
if "%ACTION%"=="1" goto backup
if "%ACTION%"=="2" goto restore
if "%ACTION%"=="3" goto prepare
if "%ACTION%"=="4" goto migrateVenv
if "%ACTION%"=="0" goto finish
echo Opcao invalida.
goto menu

:migrateVenv
set "SOURCE_VENV="
if exist "%PROJECT_ROOT%\.venv\Lib\site-packages" (
  set "SOURCE_VENV=%PROJECT_ROOT%\.venv"
)
if not defined SOURCE_VENV if exist "%PROJECT_ROOT%\venv\Lib\site-packages" (
  set "SOURCE_VENV=%PROJECT_ROOT%\venv"
)
if not defined SOURCE_VENV (
  echo ERRO: nao encontrei os pacotes da venv em .venv ou venv.
  goto finish
)
where py >nul 2>&1
if errorlevel 1 (
  echo ERRO: o launcher py nao foi encontrado. Instale o Python 3.13 e o launcher do Windows.
  goto finish
)
py -3.13 --version >nul 2>&1
if errorlevel 1 (
  echo ERRO: Python 3.13 nao foi encontrado pelo launcher py.
  goto finish
)
set "SOURCE_SITE_PACKAGES=%SOURCE_VENV%\Lib\site-packages"
echo.
echo Venv de origem:
echo   %SOURCE_VENV%
echo A venv de origem nao sera alterada. Sera exportada a lista de pacotes
echo e criada uma nova venv com Python 3.13 no destino informado.
echo Pode ser necessario acesso a internet.
set "DESTINATION_VENV="
set /p "DESTINATION_VENV=Caminho completo da nova venv (sem aspas): "
if not defined DESTINATION_VENV (
  echo Migracao cancelada.
  goto finish
)
for %%I in ("%DESTINATION_VENV%") do set "DESTINATION_VENV=%%~fI"
if exist "%DESTINATION_VENV%" (
  echo ERRO: o caminho de destino ja existe. Escolha um caminho que ainda nao exista.
  goto finish
)
for %%I in ("%DESTINATION_VENV%") do set "DESTINATION_PARENT=%%~dpI"
if not exist "%DESTINATION_PARENT%" (
  echo ERRO: a pasta pai do destino nao existe:
  echo   %DESTINATION_PARENT%
  goto finish
)
echo.
echo Destino:
echo   %DESTINATION_VENV%
set "CONFIRM="
set /p "CONFIRM=Digite MIGRAR para continuar: "
if /I not "%CONFIRM%"=="MIGRAR" (
  echo Migracao cancelada.
  goto finish
)
set "MIGRATION_FREEZE=%TEMP%\snapshot-project-freeze-%RANDOM%-%RANDOM%.txt"
set "MIGRATION_ERROR=%MIGRATION_FREEZE%.error.txt"
py -3.13 -m pip freeze --path "%SOURCE_SITE_PACKAGES%" > "%MIGRATION_FREEZE%" 2> "%MIGRATION_ERROR%"
if not errorlevel 1 (
  echo Pacotes exportados usando Python 3.13.
  goto migrationCreateVenv
)
set "FREEZE_SITE=%SOURCE_SITE_PACKAGES%"
set "MIGRATION_OUTPUT=%MIGRATION_FREEZE%"
powershell -NoProfile -Command "$site=$env:FREEZE_SITE; $out=$env:MIGRATION_OUTPUT; $lines=Get-ChildItem -LiteralPath $site -Directory -Filter '*.dist-info' | ForEach-Object { $m=Join-Path $_.FullName 'METADATA'; if (Test-Path -LiteralPath $m) { $text=Get-Content -LiteralPath $m; $n=($text | Select-String '^Name: ' | Select-Object -First 1).Line -replace '^Name: ', ''; $v=($text | Select-String '^Version: ' | Select-Object -First 1).Line -replace '^Version: ', ''; if ($n -and $v) { $n + '==' + $v } } }; if ($lines) { $lines | Sort-Object | Set-Content -LiteralPath $out -Encoding ASCII } else { exit 1 }"
if errorlevel 1 goto migrationFreezeFailed
echo AVISO: pip freeze nao funcionou; sera usada uma lista aproximada dos pacotes instalados.

:migrationCreateVenv
py -3.13 -m venv "%DESTINATION_VENV%"
if errorlevel 1 goto migrationVenvFailed
"%DESTINATION_VENV%\Scripts\python.exe" -m pip install -r "%MIGRATION_FREEZE%"
if errorlevel 1 goto migrationInstallFailed
del /q "%MIGRATION_FREEZE%" 2>nul
if exist "%MIGRATION_ERROR%" del /q "%MIGRATION_ERROR%" 2>nul
echo.
echo Venv recriada com sucesso em:
echo   %DESTINATION_VENV%
goto finish

:migrationFreezeFailed
del /q "%MIGRATION_FREEZE%" 2>nul
if exist "%MIGRATION_ERROR%" echo Detalhes do erro: %MIGRATION_ERROR%
echo ERRO: nao foi possivel exportar os pacotes da venv de origem.
goto finish

:migrationVenvFailed
del /q "%MIGRATION_FREEZE%" 2>nul
if exist "%MIGRATION_ERROR%" del /q "%MIGRATION_ERROR%" 2>nul
echo ERRO: nao foi possivel criar a nova venv no destino.
goto finish

:migrationInstallFailed
del /q "%MIGRATION_FREEZE%" 2>nul
if exist "%MIGRATION_ERROR%" del /q "%MIGRATION_ERROR%" 2>nul
echo ERRO: a venv foi criada, mas nao foi possivel instalar todos os pacotes.
echo Venv criada em:
echo   %DESTINATION_VENV%
goto finish

:prepare
if not exist "%PROJECT_ROOT%\package-lock.json" (
  echo ERRO: package-lock.json nao encontrado. Nao e seguro preparar as dependencias Node.
  goto finish
)
where npm >nul 2>&1
if errorlevel 1 (
  echo ERRO: npm nao encontrado. Instale o Node.js com npm e tente novamente.
  goto finish
)
echo.
echo Esta opcao substitui node_modules usando package-lock.json
echo e executa o build do projeto. Pode ser necessario acesso a internet.
set "CONFIRM="
set /p "CONFIRM=Preparar o projeto? Digite PREPARAR para continuar: "
if /I not "%CONFIRM%"=="PREPARAR" (
  echo Preparacao cancelada.
  goto finish
)

pushd "%PROJECT_ROOT%"
call npm ci
if errorlevel 1 goto npmInstallFailed
call npm run build
if errorlevel 1 goto projectBuildFailed
popd
echo.
echo Dependencias instaladas e build concluido com sucesso.
goto finish

:npmInstallFailed
popd
echo ERRO: npm ci falhou. Confira a mensagem acima e tente novamente depois de resolver o problema.
goto finish

:projectBuildFailed
popd
echo ERRO: as dependencias foram instaladas, mas o build falhou.
echo Confira a mensagem acima; node_modules foi atualizado.
goto finish

:backup
echo.
echo A copia inclui .env, .venv, node_modules e outros arquivos ignorados.
echo Ela pode conter senhas e ocupar bastante espaco.
set "CONFIRM="
set /p "CONFIRM=Criar a copia? Digite S para continuar: "
if /I not "%CONFIRM%"=="S" (
  echo Operacao cancelada.
  goto finish
)

call :createSnapshot "snapshot"
if errorlevel 1 (
  echo ERRO: nao foi possivel criar a copia. Confira as mensagens acima.
  goto finish
)
echo.
echo Copia criada:
echo   %SNAPSHOT%\project
echo Lista de dependencias, se disponivel:
echo   %SNAPSHOT%\dependencies
goto finish

:restore
if not exist "%BACKUP_ROOT%\snapshot-*" (
  echo Nenhuma copia encontrada em:
  echo   %BACKUP_ROOT%
  goto finish
)
echo.
echo Copias disponiveis:
set "SNAPSHOT_COUNT=0"
for /d %%D in ("%BACKUP_ROOT%\snapshot-*") do call :showSnapshot "%%~fD"
echo.
set "CHOICE="
set /p "CHOICE=Digite o numero da copia ou pressione Enter para cancelar: "
if not defined CHOICE (
  echo Restauracao cancelada.
  goto finish
)
set "SNAPSHOT_INDEX=0"
set "SELECTED_SNAPSHOT="
for /d %%D in ("%BACKUP_ROOT%\snapshot-*") do call :selectSnapshot "%%~fD"
if not defined SELECTED_SNAPSHOT (
  echo Selecao invalida.
  goto finish
)
if not exist "%SELECTED_SNAPSHOT%\project\package.json" if not exist "%SELECTED_SNAPSHOT%\project\pyproject.toml" if not exist "%SELECTED_SNAPSHOT%\project\requirements.txt" if not exist "%SELECTED_SNAPSHOT%\project\.venv\Scripts\python.exe" if not exist "%SELECTED_SNAPSHOT%\project\venv\Scripts\python.exe" if not exist "%SELECTED_SNAPSHOT%\project\.venv\Lib\site-packages" if not exist "%SELECTED_SNAPSHOT%\project\venv\Lib\site-packages" (
  echo ERRO: a copia selecionada esta incompleta ou invalida.
  goto finish
)
echo.
echo Os arquivos deste projeto serao substituidos pela copia selecionada.
echo Arquivos que nao existiam na copia serao removidos.
echo Antes, sera criada uma copia de seguranca do estado atual.
set "CONFIRM="
set /p "CONFIRM=Digite RESTAURAR para continuar: "
if /I not "%CONFIRM%"=="RESTAURAR" (
  echo Restauracao cancelada.
  goto finish
)
set "RESTORE_SOURCE=%SELECTED_SNAPSHOT%\project"
call :createSnapshot "before-restore"
if errorlevel 1 (
  echo ERRO: nao foi possivel criar a copia de seguranca. Restauracao cancelada.
  goto finish
)
call :mirrorTree "%RESTORE_SOURCE%" "%PROJECT_ROOT%"
if errorlevel 1 (
  echo ERRO: a restauracao ficou incompleta.
  echo Copia de seguranca:
  echo   %SNAPSHOT%\project
  goto finish
)
echo.
echo Projeto restaurado de:
echo   %SELECTED_SNAPSHOT%\project
echo Estado anterior salvo em:
echo   %SNAPSHOT%\project
goto finish

:validateProject
if not exist "%PROJECT_ROOT%\.git" (
  echo ERRO: coloque este .bat na raiz de um repositorio Git.
  exit /b 1
)
if not exist "%PROJECT_ROOT%\package.json" if not exist "%PROJECT_ROOT%\pyproject.toml" if not exist "%PROJECT_ROOT%\requirements.txt" if not exist "%PROJECT_ROOT%\.venv\Scripts\python.exe" if not exist "%PROJECT_ROOT%\venv\Scripts\python.exe" if not exist "%PROJECT_ROOT%\.venv\Lib\site-packages" if not exist "%PROJECT_ROOT%\venv\Lib\site-packages" (
  echo ERRO: nao encontrei um manifesto compativel nem uma venv ao lado deste .bat.
  exit /b 1
)
exit /b 0

:showSnapshot
set /a SNAPSHOT_COUNT+=1
echo   %SNAPSHOT_COUNT%. %~nx1
exit /b 0

:selectSnapshot
set /a SNAPSHOT_INDEX+=1
if "%SNAPSHOT_INDEX%"=="%CHOICE%" set "SELECTED_SNAPSHOT=%~1"
exit /b 0

:createSnapshot
call :getTimestamp
if errorlevel 1 exit /b 1
set "SNAPSHOT=%BACKUP_ROOT%\%~1-%STAMP%"
if exist "%SNAPSHOT%" (
  echo ERRO: a pasta da copia ja existe:
  echo   %SNAPSHOT%
  exit /b 1
)
mkdir "%SNAPSHOT%\dependencies" 2>nul
if errorlevel 1 (
  echo ERRO: nao foi possivel criar a pasta da copia:
  echo   %SNAPSHOT%
  exit /b 1
)
call :copyTree "%PROJECT_ROOT%" "%SNAPSHOT%\project"
if errorlevel 1 exit /b 1
call :freezeProject
exit /b 0

:getTimestamp
set "STAMP="
for /f %%I in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss-fff"') do set "STAMP=%%I"
if not defined STAMP (
  echo ERRO: nao foi possivel gerar a data da copia.
  exit /b 1
)
exit /b 0

:copyTree
robocopy "%~1" "%~2" /E /COPY:DAT /DCOPY:DAT /R:1 /W:1 /XJ
if errorlevel 8 exit /b 1
exit /b 0

:mirrorTree
robocopy "%~1" "%~2" /MIR /COPY:DAT /DCOPY:DAT /R:1 /W:1 /XJ /XF snapshot-project.bat
if errorlevel 8 exit /b 1
exit /b 0

:freezeProject
set "ENV_ROOT=%PROJECT_ROOT%\.venv"
if not exist "%ENV_ROOT%" set "ENV_ROOT=%PROJECT_ROOT%\venv"
set "SITE_PACKAGES=%ENV_ROOT%\Lib\site-packages"
set "FREEZE_FILE=%SNAPSHOT%\dependencies\python-freeze.txt"
set "ERROR_FILE=%FREEZE_FILE%.error.txt"
set "METADATA_FILE=%SNAPSHOT%\dependencies\python-metadata-inventory.txt"
set "FREEZE_OK=0"
if not exist "%ENV_ROOT%" (
  echo Nenhuma venv Python encontrada; a copia do projeto foi concluida.
  exit /b 0
)
if exist "%SITE_PACKAGES%" (
  py -3.13 -m pip freeze --path "%SITE_PACKAGES%" > "%FREEZE_FILE%" 2> "%ERROR_FILE%"
  if not errorlevel 1 set "FREEZE_OK=1"
)
if "%FREEZE_OK%"=="1" (
  if exist "%ERROR_FILE%" del /q "%ERROR_FILE%" 2>nul
  echo Lista de pacotes Python salva.
  exit /b 0
)
if exist "%FREEZE_FILE%" del /q "%FREEZE_FILE%" 2>nul
if exist "%SITE_PACKAGES%" (
  set "FREEZE_SITE=%SITE_PACKAGES%"
  set "METADATA_OUTPUT=%METADATA_FILE%"
  powershell -NoProfile -Command "$site=$env:FREEZE_SITE; $out=$env:METADATA_OUTPUT; $lines=Get-ChildItem -LiteralPath $site -Directory -Filter '*.dist-info' | ForEach-Object { $m=Join-Path $_.FullName 'METADATA'; if (Test-Path -LiteralPath $m) { $text=Get-Content -LiteralPath $m; $n=($text | Select-String '^Name: ' | Select-Object -First 1).Line -replace '^Name: ', ''; $v=($text | Select-String '^Version: ' | Select-Object -First 1).Line -replace '^Version: ', ''; if ($n -and $v) { $n + '==' + $v } } }; if ($lines) { $lines | Sort-Object | Set-Content -LiteralPath $out -Encoding ASCII } else { exit 1 }"
  if not errorlevel 1 (
    echo pip freeze nao funcionou; salvei um inventario aproximado dos pacotes.
    exit /b 0
  )
)
echo AVISO: nao foi possivel listar os pacotes Python. A venv completa esta na copia.
if exist "%METADATA_FILE%" del /q "%METADATA_FILE%" 2>nul
if exist "%ERROR_FILE%" echo Detalhes do erro: %ERROR_FILE%
exit /b 0

:finish
echo.
pause
exit /b 0
