@echo off
REM Send CMS report via SMTP (unauthenticated by default)
REM Usage: run-send-report.bat recipient [smtpHost] [attachmentPath]

IF "%1"=="" (
  ECHO Usage: run-send-report.bat recipient [smtpHost] [attachmentPath]
  ECHO Example: run-send-report.bat dummy@example.com smtp.example.com test-results\CMS_Report\index.html
  EXIT /B 2
)

SET "RECIPIENT=%~1"
SET "SMTP_HOST=%~2"
SET "ATTACHMENT=%~3"
SET "EMBED_FLAG=%~4"
IF "%~5"=="" (
  IF DEFINED SEND_ATTACHMENTS (
    SET "ATTACHMENTS=%SEND_ATTACHMENTS%"
  ) ELSE (
    SET "ATTACHMENTS="
  )
) ELSE (
  SET "ATTACHMENTS=%~5"
)

IF "%SMTP_HOST%"=="" SET SMTP_HOST=smtp.example.com
IF "%ATTACHMENT%"=="" SET ATTACHMENT=CMS_Report\index.html

 ECHO Sending %ATTACHMENT% to %RECIPIENT% via %SMTP_HOST% (embed=%EMBED_FLAG%)

SET "EXTRA_ARGS="
IF NOT "%EMBED_FLAG%"=="" SET "EXTRA_ARGS=--embed=%EMBED_FLAG%"

IF DEFINED ATTACHMENTS (
  ECHO [DEBUG] Attachments: %ATTACHMENTS%
  node utils/sendMail.js --to="%RECIPIENT%" --smtpHost="%SMTP_HOST%" --attachments="%ATTACHMENTS%" --subject="CMS Report" %EXTRA_ARGS%
) ELSE (
  ECHO [DEBUG] Attachment: %ATTACHMENT%
  node utils/sendMail.js --to="%RECIPIENT%" --smtpHost="%SMTP_HOST%" --attachment="%ATTACHMENT%" --subject="CMS Report" %EXTRA_ARGS%
)
