export interface ResponseProps {
    statusCode: number;
    message: string;
    data?: Record<string, unknown>;
    additionalContent?: Record<string, unknown>;
    additionalHeaders?: Record<string, string | number | boolean | (string | number | boolean)[]>;
}

export interface ApiResponse {
    statusCode: number;
    multiValueHeaders: Record<string, string[]>;
    body: string;
}

export const createResponse = ({ message, statusCode, additionalContent, additionalHeaders, data }: ResponseProps): ApiResponse => {
    // Validar statusCode
    if (!Number.isInteger(statusCode) || statusCode < 100 || statusCode > 599) {
        throw new Error(`Invalid status code: ${statusCode}. Must be between 100-599`);
    }

    // Determinar el origen desde environment o permitir todos
    const corsOrigin = process.env.ORIGIN || "*";

    // Preparar headers base
    const multiValueHeaders: Record<string, string[]> = {
        "Content-Type": ["application/json"],
        "Access-Control-Allow-Origin": [corsOrigin],
        "Access-Control-Allow-Methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "Access-Control-Allow-Headers": ["Content-Type", "Authorization"],
    };

    // Añadir headers adicionales si existen
    if (additionalHeaders) {
        Object.entries(additionalHeaders).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                multiValueHeaders[key] = value.map(String);
            } else {
                multiValueHeaders[key] = [String(value)];
            }
        });
    }

    // Preparar el cuerpo de la respuesta
    const responseBody = {
        message,
        ...(data && Object.keys(data).length > 0 && data),
        ...(additionalContent && Object.keys(additionalContent).length > 0 && additionalContent),
    };

    try {
        return {
            statusCode,
            multiValueHeaders,
            body: JSON.stringify(responseBody),
        };
    } catch (error) {
        // Si hay error al serializar, devolver error 500
        return {
            statusCode: 500,
            multiValueHeaders: {
                "Content-Type": ["application/json"],
                "Access-Control-Allow-Origin": [corsOrigin],
            },
            body: JSON.stringify({
                message: "Error interno del servidor",
                error: "Failed to serialize response data",
            }),
        };
    }
};
