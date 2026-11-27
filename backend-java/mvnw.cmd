@echo off
setlocal

rem Maven Wrapper simples: baixa o Maven na primeira execucao e depois so reutiliza.
rem Uso:  .\mvnw.cmd spring-boot:run

set "MAVEN_VERSION=3.9.9"
set "WRAPPER_DIR=%USERPROFILE%\.m2\wrapper"
set "MVN_HOME=%WRAPPER_DIR%\apache-maven-%MAVEN_VERSION%"

if not exist "%MVN_HOME%\bin\mvn.cmd" (
  echo Baixando o Maven %MAVEN_VERSION% - isso acontece so na primeira vez...
  if not exist "%WRAPPER_DIR%" mkdir "%WRAPPER_DIR%"
  powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -UseBasicParsing -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip' -OutFile '%WRAPPER_DIR%\maven.zip'; Expand-Archive -Force -Path '%WRAPPER_DIR%\maven.zip' -DestinationPath '%WRAPPER_DIR%'; Remove-Item '%WRAPPER_DIR%\maven.zip'"
  if errorlevel 1 (
    echo Falha ao baixar o Maven. Verifique a conexao com a internet.
    exit /b 1
  )
)

call "%MVN_HOME%\bin\mvn.cmd" %*
exit /b %ERRORLEVEL%
