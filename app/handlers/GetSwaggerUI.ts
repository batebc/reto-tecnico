import { APIGatewayProxyResult } from "aws-lambda";

export const handler = async (): Promise<APIGatewayProxyResult> => {
  const html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Star Wars Fusion API - Documentación</title>
  <link rel="stylesheet" type="text/css" href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.10.5/swagger-ui.min.css">
  
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    }
    
    .custom-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      text-align: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .custom-header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 600;
    }
    
    .custom-header p {
      margin: 10px 0 0 0;
      opacity: 0.9;
      font-size: 14px;
    }
    
    #swagger-ui {
      max-width: 1460px;
      margin: 0 auto;
    }
    
    .auth-instructions {
      background: #fff3cd;
      border-left: 4px solid #ffc107;
      padding: 15px;
      margin: 20px;
      border-radius: 4px;
      max-width: 1420px;
      margin-left: auto;
      margin-right: auto;
    }
    
    .auth-instructions h3 {
      margin-top: 0;
      color: #856404;
    }
    
    .auth-instructions code {
      background: #fff;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: monospace;
      color: #e83e8c;
    }
    
    .auth-instructions ol {
      margin: 10px 0;
      padding-left: 20px;
    }
    
    .auth-instructions li {
      margin: 8px 0;
      color: #856404;
    }
  </style>
</head>
<body>
  <div class="custom-header">
    <h1>Star Wars Fusion API</h1>
    <p>Documentación Interactiva y Herramienta de Pruebas</p>
  </div>
  
  <div class="auth-instructions">
    <h3>Cómo Probar Endpoints Protegidos</h3>
    <ol>
      <li>Primero, ejecuta el endpoint <code>POST /login</code> con las credenciales de prueba</li>
      <li>Copia el <code>token</code> que recibes en la respuesta</li>
      <li>Haz clic en el botón <strong>"Authorize"</strong> (candado verde) en la parte superior</li>
      <li>Pega el token en el campo que aparece y haz clic en "Authorize"</li>
      <li>Ahora puedes probar los endpoints protegidos como <code>/store</code> y <code>/history</code></li>
    </ol>
    <p><strong>Credenciales de prueba:</strong> <code>admin@starwars.com</code> / <code>admin123</code></p>
  </div>
  
  <div id="swagger-ui"></div>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.10.5/swagger-ui-bundle.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.10.5/swagger-ui-standalone-preset.min.js"></script>
  
  <script>
    window.onload = function() {
      const currentUrl = window.location.href;
      const baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf('/'));
      
      const ui = SwaggerUIBundle({
        url: baseUrl + "/docs",
        
        dom_id: '#swagger-ui',
        
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        
        layout: "StandaloneLayout",
        
        defaultModelsExpandDepth: 1,
        
        persistAuthorization: true,
        
        displayRequestDuration: true,
        
        tryItOutEnabled: true,
        
        requestSnippetsEnabled: true,
        
        requestSnippets: {
          generators: {
            curl_bash: {
              title: "cURL (bash)",
              syntax: "bash"
            },
            curl_powershell: {
              title: "cURL (PowerShell)",
              syntax: "powershell"
            },
            curl_cmd: {
              title: "cURL (CMD)",
              syntax: "bash"
            }
          },
          defaultExpanded: true,
          languages: null
        }
      });
      
      window.ui = ui;
      
      console.log('%c Star Wars Fusion API', 'font-size: 20px; font-weight: bold; color: #667eea;');
      console.log('%cDocumentación cargada exitosamente. Usa los endpoints de prueba directamente desde esta interfaz.', 'color: #764ba2;');
    };
  </script>
</body>
</html>
  `;

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
    body: html,
  };
};
