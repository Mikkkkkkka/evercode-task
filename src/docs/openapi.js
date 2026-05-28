const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Evercode Task API",
    version: "1.0.0",
  },
  servers: [
    {
      url: "http://localhost:3000",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
      },
    },
    schemas: {
      Currency: {
        type: "object",
        required: ["name", "ticker"],
        properties: {
          name: {
            type: "string",
            example: "Bitcoin",
          },
          ticker: {
            type: "string",
            example: "BTC",
          },
        },
      },
      Price: {
        type: "object",
        required: ["symbol", "price"],
        properties: {
          symbol: {
            type: "string",
            example: "BTCUSDT",
          },
          price: {
            type: "string",
            example: "68000.00000000",
          },
        },
      },
      ErrorResponse: {
        type: "object",
        required: ["error"],
        properties: {
          error: {
            type: "string",
          },
        },
      },
    },
  },
  paths: {
    "/status": {
      get: {
        summary: "Health check",
        responses: {
          200: {
            description: "Server is running",
            content: {
              "text/plain": {
                schema: {
                  type: "string",
                  example: "ok",
                },
              },
            },
          },
        },
      },
    },
    "/currencies": {
      get: {
        summary: "List currencies",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Currency list",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Currency" },
                },
              },
            },
          },
          403: { description: "Forbidden" },
        },
      },
      post: {
        summary: "Create currency",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Currency" },
            },
          },
        },
        responses: {
          201: {
            description: "Currency created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Currency" },
              },
            },
          },
          400: { description: "Validation error" },
          403: { description: "Forbidden" },
          409: { description: "Currency already exists" },
        },
      },
    },
    "/currencies/{ticker}": {
      get: {
        summary: "Get currency by ticker",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "ticker",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          200: {
            description: "Currency",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Currency" },
              },
            },
          },
          403: { description: "Forbidden" },
          404: { description: "Currency not found" },
        },
      },
      put: {
        summary: "Update currency",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "ticker",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Currency" },
            },
          },
        },
        responses: {
          200: {
            description: "Currency updated",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Currency" },
              },
            },
          },
          400: { description: "Validation error" },
          403: { description: "Forbidden" },
          404: { description: "Currency not found" },
        },
      },
      delete: {
        summary: "Delete currency",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "ticker",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          204: { description: "Currency deleted" },
          403: { description: "Forbidden" },
          404: { description: "Currency not found" },
        },
      },
    },
    "/price": {
      get: {
        summary: "Get Binance prices containing saved currency ticker",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "currency",
            in: "query",
            required: true,
            schema: { type: "string", example: "BTC" },
          },
        ],
        responses: {
          200: {
            description: "Matching Binance prices",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Price" },
                },
              },
            },
          },
          400: { description: "Validation error" },
          403: { description: "Forbidden" },
          404: { description: "Currency not found" },
          502: { description: "Binance is unavailable or returned invalid data" },
        },
      },
    },
    "/openapi.json": {
      get: {
        summary: "OpenAPI document",
        responses: {
          200: {
            description: "OpenAPI JSON document",
          },
        },
      },
    },
  },
};

export default openApiDocument;
